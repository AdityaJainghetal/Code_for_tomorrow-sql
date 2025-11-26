// import { Request, Response } from "express";
// import { db } from "../config/db";

// // Create Blog
// export const createBlog = async (req: Request, res: Response) => {
//   const { title, content } = req.body;
//   const image = req.file ? req.file.filename : null;

//   try {
//     await db.query(
//       "INSERT INTO blogs (title, content, image) VALUES (?, ?, ?)",
//       [title, content, image]
//     );
//     res.status(201).json({ message: "Blog created successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // Get All Blogs
// export const getAllBlogs = async (req: Request, res: Response) => {
//   try {
//     const [rows] = await db.query("SELECT * FROM blogs ORDER BY id DESC");
//     res.json(rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // Get Single Blog
// export const getBlogById = async (req: Request, res: Response) => {
//   const { id } = req.params;
//   try {
//     const [rows] = await db.query("SELECT * FROM blogs WHERE id = ?", [id]);
//     if ((rows as any).length === 0) return res.status(404).json({ message: "Blog not found" });
//     res.json((rows as any)[0]);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // Update Blog
// export const updateBlog = async (req: Request, res: Response) => {
//   const { id } = req.params;
//   const { title, content } = req.body;
//   const image = req.file ? req.file.filename : null;

//   try {
//     const [existing] = await db.query("SELECT * FROM blogs WHERE id = ?", [id]);
//     if ((existing as any).length === 0) return res.status(404).json({ message: "Blog not found" });

//     const updateQuery = image
//       ? "UPDATE blogs SET title=?, content=?, image=? WHERE id=?"
//       : "UPDATE blogs SET title=?, content=? WHERE id=?";

//     const params = image ? [title, content, image, id] : [title, content, id];

//     await db.query(updateQuery, params);
//     res.json({ message: "Blog updated successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // Delete Blog
// export const deleteBlog = async (req: Request, res: Response) => {
//   const { id } = req.params;
//   try {
//     await db.query("DELETE FROM blogs WHERE id = ?", [id]);
//     res.json({ message: "Blog deleted successfully" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error" });
//   }
// };



import { Request, Response } from "express";
import { db } from "../config/db";
import fs from "fs";
import path from "path";

// Get all blogs
export const getAllBlogs = async (req: Request, res: Response) => {
  try {
    const [rows] = await db.query("SELECT * FROM blogs ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get blog by ID
export const getBlogById = async (req: Request, res: Response) => {
  try {
    const [rows] = await db.query("SELECT * FROM blogs WHERE id = ?", [req.params.id]);
    res.json((rows as any)[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Create blog
export const createBlog = async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;
    const image = req.file ? req.file.filename : null;

    const [result] = await db.query(
      "INSERT INTO blogs (title, content, image) VALUES (?, ?, ?)",
      [title, content, image]
    );

    res.status(201).json({ id: (result as any).insertId, title, content, image });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update blog
export const updateBlog = async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;
    const id = req.params.id;

    // Get current blog to remove old image if replaced
    const [rows] = await db.query("SELECT * FROM blogs WHERE id = ?", [id]);
    const blog = (rows as any)[0];

    let image = blog.image;
    if (req.file) {
      // Remove old image
      if (image) {
        fs.unlinkSync(path.join(__dirname, "../uploads", image));
      }
      image = req.file.filename;
    }

    await db.query(
      "UPDATE blogs SET title = ?, content = ?, image = ? WHERE id = ?",
      [title, content, image, id]
    );

    res.json({ id, title, content, image });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete blog
export const deleteBlog = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    const [rows] = await db.query("SELECT * FROM blogs WHERE id = ?", [id]);
    const blog = (rows as any)[0];

    // Remove image from uploads
    if (blog?.image) {
      fs.unlinkSync(path.join(__dirname, "../uploads", blog.image));
    }

    await db.query("DELETE FROM blogs WHERE id = ?", [id]);

    res.json({ message: "Blog deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
