const { Router } = require("express");
const bcrypt = require("bcryptjs");
const passport = require("../passport");
const prisma = require("../db");

const router = Router();

//GET
router.get("/sign-up", (req, res) => {
  res.render("sign-up", { error: null });
});

router.get("/login", (req, res) => {
  res.render("login", { error: null });
});

//POST
router.post("/sign-up", async (req, res, next) => {
  try {
    const username = (req.body.username || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    if (!username || !email || !password) {
      return res.status(400).render("sign-up", {
        error: "All fields are required",
      });
    }
    const existingUSer = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });
    if (existingUSer) {
      return res.status(400).render("sign-up", {
        error: "That email or username is already taken",
      });
    }
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        username,
        email,
        passwordHash,
      },
    });

    req.login(newUser, (err) => {
      if (err) return next(err);
      return res.redirect("/");
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/login",
  passport.authenticate("local", {
    successRedirect: "/",
    failureRedirect: "/login",
  }),
);

router.post("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    return res.redirect("/login");
  });
});

module.exports = router;
