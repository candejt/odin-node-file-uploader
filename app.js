require("dotenv").config();
const express = require("express");
const session = require("express-session");
const { PrismaSessionStore } = require("@quixo3/prisma-session-store");
const prisma = require("./db");
const passport = require("./passport");
const authRouter = require("./routes/authRouter");
const folderRouter = require("./routes/folderRouter");
const path = require("path");

const app = express();

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: false }));

app.use(
  session({
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,
    }),
  }),
);

app.use(passport.initialize());
app.use(passport.session());
app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  next();
});
app.use((req, res, next) => {
  res.locals.currentUser = req.user || null;
  next();
});
app.use("/", authRouter);
app.use("/folder", folderRouter);

app.get("/", async (req, res, next) => {
  try {
    let folders = [];
    if (req.user) {
      folders = await prisma.folder.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: "asc" },
      });
    }
    res.render("index", { folders });
  } catch (err) {
    next(err);
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
