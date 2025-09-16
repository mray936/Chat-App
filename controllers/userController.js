const User = require("../models/userModel");
const Chat = require("../models/chatModel");
const bcrypt = require("bcrypt");
exports.registerLoad = async (req, res) => {
  try {
    res.render("register");
  } catch (error) {
    console.log(error.message);
  }
};

exports.register = async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      image: "images/" + req.file.filename,
      password: hashedPassword,
    });
    await user.save();

    res.render("register", { message: "your registration is successful" });
  } catch (error) {
    console.log(error.message);
  }
};

exports.loadLogin = async (req, res) => {
  try {
    res.render("login");
  } catch (error) {
    console.log(error.message);
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    //console.log(req.body, "req.body====");
    const userData = await User.findOne({ email: email }); //pass : test=test,demo=demo123,abc=abc123
    if (userData) {
      const passwordMatch = await bcrypt.compare(password, userData.password);
      // console.log(passwordMatch, "passwordMatch=====");
      if (passwordMatch) {
        req.session.user = userData; //stores sesssion in user variable
        res.redirect("/dashboard");
      } else {
        res.render("login", { message: "Email and password is Incorrect !" });
      }
    } else {
      res.render("login", { message: "Email and password is Incorrect !" });
    }
  } catch (error) {
    console.log(error.message);
  }
};

exports.logout = async (req, res) => {
  try {
    req.session.destroy();
    res.redirect("/");
  } catch (error) {
    console.log(error.message);
  }
};

exports.loadDashboard = async (req, res) => {
  // console.log(req.session.user);
  try {
    var users = await User.find({ _id: { $nin: [req.session.user._id] } });
    res.render("dashboard", { user: req.session.user, users: users });
  } catch (error) {
    console.log(error.message);
  }
};

exports.saveChat = async (req, res) => {
  try {
    //console.log(req.body, "req.body==================>>>>>>>>>");
    const newChat = await new Chat({
      sender_id: req.body.sender_id,
      receiver_id: req.body.receiver_id,
      message: req.body.message,
    }).save();
    //console.log(newChat, "newChat==========");
    return res
      .status(200)
      .send({ success: true, data: newChat, msg: "Chat inserted" });
  } catch (error) {
    console.log(error.message);
    return res.status(400).send({ success: false, msg: error.message });
  }
};

exports.deleteChat = async (req, res) => {
  try {
    await Chat.deleteOne({ _id: req.body.id });

    res.status(200).send({ success: true });
  } catch (error) {
    console.log(error.message);
    return res.status(400).send({ success: false, msg: error.message });
  }
};
