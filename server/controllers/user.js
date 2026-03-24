import user from '../models/userModel.js';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
export const register = async (req, res) => {
  const { firstname, lastname, email, password } = req.body;
  try {
    const existingUser = await user.findOne({ email });
    if (existingUser)
      return res.status(400).json({ error: 'User already Exits' });
    const fullname = firstname + ' ' + lastname;
    const newuser = new user({ email, password, name: fullname });
    const token = await newuser.generateAuthToken();
    await newuser.save();
    res.json({ message: 'success', token: token });
  } catch (error) {
    console.log('Error in register ' + error);
    res.status(500).send(error);
  }
};
export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const valid = await user.findOne({ email });
    if (!valid) res.status(200).json({ message: 'User dont exist' });
    const validPassword = await bcrypt.compare(password, valid.password);
    if (!validPassword) {
      res.status(200).json({ message: 'Invalid Credentials' });
    } else {
      const token = await valid.generateAuthToken();
      await valid.save();
      res.cookie('userToken', token, {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
      });
      res.status(200).json({ token: token, status: 200 });
    }
  } catch (error) {
    res.status(500).json({ error: error });
  }
};
export const validUser = async (req, res) => {
  try {
    const validuser = await user
      .findOne({ _id: req.rootUserId })
      .select('-password');
    if (!validuser) res.json({ message: 'user is not valid' });
    res.status(201).json({
      user: validuser,
      token: req.token,
    });
  } catch (error) {
    res.status(500).json({ error: error });
    console.log(error);
  }
};
export const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    const client = new OAuth2Client(process.env.CLIENT_ID);

    const verify = await client.verifyIdToken({
      idToken: token,
      audience: process.env.CLIENT_ID,
    });

    const { email_verified, email, name, picture } = verify.payload;

    if (!email_verified) {
      return res.status(400).json({ error: 'Email Not Verified' });
    }

    let userDoc = await user.findOne({ email }).select('-password');

    if (!userDoc) {
      userDoc = new user({
        name: name,
        profilePic: picture,
        email,
      });
      await userDoc.save();
    }

    const jwtToken = await userDoc.generateAuthToken();

    res.status(200).json({ token: jwtToken, user: userDoc });

  } catch (error) {
    console.error('Google Auth Error:', error);
    res.status(500).json({ error: 'Google Authentication Failed' });
  }
};

export const logout = (req, res) => {
  req.rootUser.tokens = req.rootUser.tokens.filter((e) => e.token != req.token);
};
export const searchUsers = async (req, res) => {
  // const { search } = req.query;
  const search = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { email: { $regex: req.query.search, $options: 'i' } },
        ],
      }
    : {};

  const users = await user.find(search).find({ _id: { $ne: req.rootUserId } });
  res.status(200).send(users);
};
export const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const selectedUser = await user.findOne({ _id: id }).select('-password');
    res.status(200).json(selectedUser);
  } catch (error) {
    res.status(500).json({ error: error });
  }
};
export const updateInfo = async (req, res) => {
  const { id } = req.params;
  const { bio, name } = req.body;
  const updatedUser = await user.findByIdAndUpdate(id, { name, bio });
  return updatedUser;
};
export const uploadProfile = async (req, res) => {
  try {
    // validate userId ObjectId
    const { userId } = req.body;
    console.log("Upload userId received:", userId, "type:", typeof userId, "length:", userId?.length);
    if (!userId || userId.length !== 24) {
      return res.status(400).json({ error: "Invalid userId", received: userId });
    }
    // image URL
    const imageUrl = `http://localhost:8000/uploads/${req.file.filename}`;
    const updatedUser = await user.findByIdAndUpdate(
      userId,
      { profilePic: imageUrl },
      { new: true }
    ).select('-password');
    
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ user: updatedUser });

  } catch (error) {
    console.error("Upload Error:", error.stack || error);
    res.status(500).json({ error: error.message });
  }
};
