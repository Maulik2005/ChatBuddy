import express from "express";
const router = express.Router();
import { sendMessage, getMessages,reactToMessage} from "../controllers/messageControllers.js";
import { Auth } from "../middleware/user.js";
router.post("/", Auth, sendMessage);
router.get("/:chatId", Auth, getMessages);
router.put("/react", Auth, reactToMessage);
export default router;
