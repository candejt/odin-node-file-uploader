const { Router } = require("express");
const prisma = require("../db");
const { ensureAuthenticated } = require("../middleware/authMiddleware");
const upload = require("../config/multer");
const { fileLoader } = require("ejs");

const router = Router();
router.use(ensureAuthenticated);

//Create
router.post("/", async (req, res, next) => {
  try {
    const name = (req.body.name || "").trim();
    if (!name) {
      return res.redirect("/");
    }
    await prisma.folder.create({
      data: {
        name,
        userId: req.user.id,
      },
    });
    res.redirect("/");
  } catch (err) {
    next(err);
  }
});

//Read
router.get("/:id", async (req, res, next) => {
  try {
    const folderId = Number(req.params.id);
    if (!Number.isInteger(folderId) || folderId <= 0) {
      return res.status(400).send("Invalid folder ID");
    }
    const folder = await prisma.folder.findFirst({
      where: {
        id: folderId,
        userId: req.user.id,
      },
      include: {
        files: true,
      },
    });
    if (!folder) {
      return res.status(404).send("Folder not found");
    }
    res.render("folder", { folder });
  } catch (err) {
    next(err);
  }
});

//Update
router.post("/:id/edit", async (req, res, next) => {
  try {
    const folderId = Number(req.params.id);
    if (!Number.isInteger(folderId) || folderId <= 0) {
      return res.status(400).send("Invalid folder ID");
    }
    const name = (req.body.name || "").trim();
    if (!name) {
      return res.redirect(`/folder/${folderId}`);
    }
    const result = await prisma.folder.updateMany({
      where: {
        id: folderId,
        userId: req.user.id,
      },
      data: {
        name,
      },
    });
    if (result.count === 0) {
      return res.status(404).send("Folder not found");
    }
    res.redirect(`/folder/${folderId}`);
  } catch (err) {
    next(err);
  }
});

//Delete
router.post("/:id/delete", async (req, res, next) => {
  try {
    const folderId = Number(req.params.id);
    if (!Number.isInteger(folderId) || folderId <= 0) {
      return res.status(400).send("Invalid folder ID");
    }
    const result = await prisma.folder.deleteMany({
      where: {
        id: folderId,
        userId: req.user.id,
      },
    });
    if (result.count === 0) {
      return res.status(404).send("Folder not found");
    }
    res.redirect("/");
  } catch (err) {
    next(err);
  }
});

//Upload
router.post("/:id/upload", (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).send("File size exceeds 5MB");
      }
      return res.status(400).send(err.message || "Error uploading file");
    }
    if (!req.file) {
      return res.status(400).send("Please select a file.");
    }
    const folderId = Number(req.params.id);
    res.redirect(`/folder/${folderId}`);
  });
});

module.exports = router;
