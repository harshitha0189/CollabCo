import { Router } from "express";
import { protect, allowRoles } from "../middleware/auth.js";
import * as auth from "../controllers/authController.js";
import * as profiles from "../controllers/profileController.js";
import * as campaigns from "../controllers/campaignController.js";
import * as applications from "../controllers/applicationController.js";
import * as reviews from "../controllers/reviewController.js";

const router = Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

router.post("/auth/register", asyncRoute(auth.register));
router.post("/auth/login", asyncRoute(auth.login));
router.get("/auth/me", protect, asyncRoute(auth.currentUser));

router.get("/creators", asyncRoute(profiles.listCreators));
router.get("/creators/me", protect, allowRoles("creator"), asyncRoute(profiles.getCreator));
router.get("/creators/:userId", protect, asyncRoute(profiles.getCreator));
router.put("/creators/me", protect, allowRoles("creator"), asyncRoute(profiles.updateCreator));

router.get("/brands/me", protect, allowRoles("brand"), asyncRoute(profiles.getBrand));
router.get("/brands/:userId", protect, asyncRoute(profiles.getBrand));
router.put("/brands/me", protect, allowRoles("brand"), asyncRoute(profiles.updateBrand));

router.get("/campaigns", asyncRoute(campaigns.listCampaigns));
router.get("/campaigns/mine", protect, allowRoles("brand"), asyncRoute(campaigns.brandCampaigns));
router.post("/campaigns", protect, allowRoles("brand"), asyncRoute(campaigns.createCampaign));
router.get("/campaigns/:id", asyncRoute(campaigns.getCampaign));
router.put("/campaigns/:id", protect, allowRoles("brand"), asyncRoute(campaigns.updateCampaign));
router.delete("/campaigns/:id", protect, allowRoles("brand"), asyncRoute(campaigns.deleteCampaign));
router.delete("/admin/campaigns/:id", protect, allowRoles("admin"), asyncRoute(campaigns.adminDeleteCampaign));

router.post("/campaigns/:campaignId/applications", protect, allowRoles("creator"), asyncRoute(applications.apply));
router.get("/applications/mine", protect, allowRoles("creator"), asyncRoute(applications.myApplications));
router.get("/applications/brand", protect, allowRoles("brand"), asyncRoute(applications.brandApplications));
router.get("/campaigns/:campaignId/applications", protect, allowRoles("brand"), asyncRoute(applications.campaignApplications));
router.patch("/applications/:id", protect, allowRoles("brand"), asyncRoute(applications.updateApplication));

router.get("/reviews/me", protect, asyncRoute(profiles.listReviews));
router.get("/reviews/user/:userId", protect, asyncRoute(profiles.listReviews));
router.post("/reviews", protect, asyncRoute(reviews.createReview));

router.get("/admin/stats", protect, allowRoles("admin"), asyncRoute(profiles.adminStats));
router.get("/admin/users", protect, allowRoles("admin"), asyncRoute(profiles.adminUsers));
router.get("/admin/campaigns", protect, allowRoles("admin"), asyncRoute(profiles.adminCampaigns));
router.delete("/admin/users/:id", protect, allowRoles("admin"), asyncRoute(profiles.deleteUser));

export default router;
