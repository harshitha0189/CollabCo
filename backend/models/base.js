import { randomUUID } from "node:crypto";
import { getDB } from "../config/db.js";

const models = new Map();
const idOf = (value) => value && typeof value === "object" && "_id" in value ? value._id : value;
const asDate = (value) => value == null ? value : new Date(value);

function matchesValue(actual, expected) {
  if (expected instanceof RegExp) return expected.test(String(actual ?? ""));
  if (expected && typeof expected === "object" && !(expected instanceof Date) && !Array.isArray(expected)) {
    if ("$in" in expected) {
      const choices = expected.$in;
      return Array.isArray(actual)
        ? actual.some((item) => choices.some((choice) => matchesValue(item, choice)))
        : choices.some((choice) => matchesValue(actual, choice));
    }
    if ("$gt" in expected) return new Date(actual) > new Date(expected.$gt);
    if ("$lt" in expected) return new Date(actual) < new Date(expected.$lt);
  }
  if (Array.isArray(actual) && !Array.isArray(expected)) return actual.includes(expected);
  return String(idOf(actual) ?? "") === String(idOf(expected) ?? "");
}

function matches(record, filter = {}) {
  if (filter.$or && !filter.$or.some((condition) => matches(record, condition))) return false;
  if (filter.$text) {
    const phrase = String(filter.$text.$search || "").toLowerCase();
    if (!["title", "description", "niche"].some((field) => String(record[field] || "").toLowerCase().includes(phrase))) return false;
  }
  return Object.entries(filter).every(([key, value]) => {
    if (key === "$or" || key === "$text") return true;
    return matchesValue(record[key], value);
  });
}

function parseRow(model, row) {
  if (!row) return null;
  const data = { ...row, _id: row.id };
  delete data.id;
  for (const field of model.jsonFields) {
    try {
      data[field] = JSON.parse(data[field]);
    } catch {
      data[field] = model.defaults[field];
    }
  }
  data.createdAt = asDate(data.createdAt);
  data.updatedAt = asDate(data.updatedAt);
  Object.defineProperties(data, {
    save: { enumerable: false, value: async () => model.save(data) },
    deleteOne: { enumerable: false, value: async () => model.deleteOne({ _id: data._id }) }
  });
  return data;
}

function project(record, selection, model) {
  if (!record) return record;
  if (!selection && model.hidden.length === 0) return record;
  const includePassword = selection.includes("+password");
  const excluded = selection.split(/\s+/).filter((field) => field.startsWith("-")).map((field) => field.slice(1));
  const included = selection.split(/\s+/).filter((field) => field && !field.startsWith("-") && !field.startsWith("+"));
  const result = {};
  const keys = included.length ? [...new Set(["_id", ...included])] : Object.keys(record);
  for (const key of keys) {
    if (excluded.includes(key) || (model.hidden.includes(key) && !includePassword)) continue;
    if (key in record) result[key] = record[key];
  }
  Object.defineProperties(result, {
    save: { enumerable: false, value: record.save },
    deleteOne: { enumerable: false, value: record.deleteOne }
  });
  return result;
}

async function populateRecord(record, model, specs) {
  if (!record) return record;
  for (const specValue of specs) {
    const spec = typeof specValue === "string" ? { path: specValue } : specValue;
    const relatedModel = models.get(model.relations[spec.path]);
    const value = record[spec.path];
    if (!relatedModel || value == null) continue;
    const related = await relatedModel.findById(idOf(value));
    record[spec.path] = related
      ? project(await populateRecord(related, relatedModel, spec.populate
        ? (Array.isArray(spec.populate) ? spec.populate : [spec.populate])
        : []), spec.select || "", relatedModel)
      : null;
  }
  return record;
}

class Query {
  constructor(model, executor) {
    this.model = model;
    this.executor = executor;
    this.sortBy = null;
    this.maxResults = null;
    this.selection = "";
    this.populates = [];
    this.promise = null;
  }

  sort(spec) { this.sortBy = spec; return this; }
  limit(value) { this.maxResults = Number(value); return this; }
  select(value) { this.selection = value || ""; return this; }
  lean() { return this; }
  populate(spec, select) {
    this.populates.push(typeof spec === "string" && select ? { path: spec, select } : spec);
    return this;
  }

  async execute() {
    let result = await this.executor();
    if (Array.isArray(result)) {
      if (this.sortBy) {
        const [[field, direction]] = Object.entries(this.sortBy);
        result.sort((a, b) => {
          const left = a[field] instanceof Date ? a[field].getTime() : a[field];
          const right = b[field] instanceof Date ? b[field].getTime() : b[field];
          return (left < right ? -1 : left > right ? 1 : 0) * (direction === -1 ? -1 : 1);
        });
      }
      if (this.maxResults != null) result = result.slice(0, this.maxResults);
    }
    const convert = async (record) => {
      if (!record) return record;
      await populateRecord(record, this.model, this.populates);
      return project(record, this.selection, this.model);
    };
    return Array.isArray(result) ? Promise.all(result.map(convert)) : convert(result);
  }

  then(resolve, reject) {
    this.promise ||= this.execute();
    return this.promise.then(resolve, reject);
  }
  catch(reject) { return this.then(undefined, reject); }
}

export function createModel(name, table, { fields, jsonFields = [], defaults = {}, relations = {}, hidden = [], validate }) {
  const model = { name, table, fields, jsonFields, defaults, relations, hidden, validate };
  models.set(name, model);
  const allFields = ["id", ...fields, "createdAt", "updatedAt"];

  model.serialize = (record) => {
    const value = { ...defaults, ...record, _id: record._id || record.id || randomUUID() };
    delete value.id;
    if (name === "User") {
      value.name = String(value.name || "").trim();
      value.email = String(value.email || "").trim().toLowerCase();
    }
    const now = new Date().toISOString();
    value.createdAt = value.createdAt ? new Date(value.createdAt).toISOString() : now;
    value.updatedAt = now;
    return Object.fromEntries(allFields.map((column) => {
      const key = column === "id" ? "_id" : column;
      const raw = idOf(value[key]);
      const stored = key === "deadline" && raw instanceof Date ? raw.toISOString() : raw;
      const fallback = defaults[key] ?? null;
      return [column, jsonFields.includes(key) ? JSON.stringify(stored ?? fallback) : stored ?? fallback];
    }));
  };

  model.save = async (record) => {
    model.validate?.({ ...defaults, ...record });
    const serialized = model.serialize(record);
    const columns = Object.keys(serialized);
    const updates = columns.filter((column) => column !== "id").map((column) => `${column} = excluded.${column}`).join(", ");
    const sql = `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")}) ON CONFLICT(id) DO UPDATE SET ${updates}`;
    getDB().prepare(sql).run(...columns.map((column) => serialized[column]));
    return parseRow(model, getDB().prepare(`SELECT * FROM ${table} WHERE id = ?`).get(serialized.id));
  };

  model.create = async (records) => Array.isArray(records)
    ? Promise.all(records.map((record) => model.create(record)))
    : model.save(records);

  model.find = (filter = {}) => new Query(model, async () =>
    getDB().prepare(`SELECT * FROM ${table}`).all().map((row) => parseRow(model, row)).filter((record) => matches(record, filter)));
  model.findOne = (filter = {}) => new Query(model, async () =>
    getDB().prepare(`SELECT * FROM ${table}`).all().map((row) => parseRow(model, row)).find((record) => matches(record, filter)) || null);
  model.findById = (id) => model.findOne({ _id: String(id) });
  model.findOneAndUpdate = (filter, updates, options = {}) => new Query(model, async () => {
    let record = await model.findOne(filter);
    if (!record && options.upsert) {
      const initial = Object.fromEntries(Object.entries(filter).filter(([, value]) => typeof value !== "object"));
      record = await model.create({ ...initial, ...updates });
    } else if (record) {
      Object.assign(record, updates.$set || updates);
      record = await model.save(record);
    }
    return record;
  });
  model.findByIdAndDelete = async (id) => {
    const record = await model.findById(id);
    if (record) await model.deleteOne({ _id: id });
    return record;
  };
  model.countDocuments = async (filter = {}) => (await model.find(filter)).length;
  model.exists = async (filter = {}) => Boolean(await model.findOne(filter));
  model.deleteOne = async (filter = {}) => {
    const record = await model.findOne(filter);
    if (record) getDB().prepare(`DELETE FROM ${table} WHERE id = ?`).run(record._id);
    return { deletedCount: record ? 1 : 0 };
  };
  model.deleteMany = async (filter = {}) => {
    const records = await model.find(filter);
    const statement = getDB().prepare(`DELETE FROM ${table} WHERE id = ?`);
    for (const record of records) statement.run(record._id);
    return { deletedCount: records.length };
  };
  model.updateOne = async (filter, update) => {
    const record = await model.findOne(filter);
    if (!record) return { matchedCount: 0, modifiedCount: 0 };
    Object.assign(record, update.$set || update);
    await model.save(record);
    return { matchedCount: 1, modifiedCount: 1 };
  };

  return model;
}
