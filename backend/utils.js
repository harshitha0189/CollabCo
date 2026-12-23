export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const httpUrlValidator = {
  validator: (value) => !value || /^https?:\/\/\S+$/i.test(value),
  message: "URL must use HTTP or HTTPS."
};
