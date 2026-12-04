
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ======================================================
// REGISTER USER
// ======================================================
const registerUser = async (req, res) => {
  try {
    const {
      name,
      registerNumber,
      username,
      email,
      password,
      role,
      year,
    } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Password is required",
      });
    }

    let existingUser;

    if (role === "student") {
      existingUser = await User.findOne({ registerNumber });
    } else {
      existingUser = await User.findOne({ username });
    }

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      registerNumber,
      username,
      email,
      password: hashedPassword,
      role,
      year,
    });

    await user.save();

    return res.status(201).json({
      message: "User Registered Successfully",
      user: {
        id: user._id,
        name: user.name,
        registerNumber: user.registerNumber,
        username: user.username,
        email: user.email,
        role: user.role,
        year: user.year,
      },
    });
  } catch (error) {
    console.error("Register User Error:", error);

    return res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

// ======================================================
// LOGIN USER
// ======================================================
const loginUser = async (req, res) => {
  try {
    const { loginId, password, role } = req.body;

    if (!loginId || !password || !role) {
      return res.status(400).json({
        message: "Login ID, password and role are required",
      });
    }

    let user;

    if (role === "student") {
      user = await User.findOne({
        registerNumber: loginId.trim(),
        role: "student",
      });
    } else {
      user = await User.findOne({
        username: loginId.trim(),
        role,
      });
    }

    if (!user) {
      return res.status(400).json({
        message: "Invalid Login ID",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login Successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        registerNumber: user.registerNumber,
        username: user.username,
        email: user.email,
        role: user.role,
        year: user.year,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

// ======================================================
// ADD STUDENT
// Student password = Register Number
// ======================================================
const addStudent = async (req, res) => {
  try {
    const { name, registerNumber, email, year } = req.body;

    const cleanName = name?.trim();
    const cleanRegisterNumber = registerNumber?.trim();
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanName || !cleanRegisterNumber || !cleanEmail || !year) {
      return res.status(400).json({
        message: "Name, register number, email and year are required",
      });
    }

    if (year !== "I MCA" && year !== "II MCA") {
      return res.status(400).json({
        message: "Invalid MCA year",
      });
    }

    const existingRegisterNumber = await User.findOne({
      registerNumber: cleanRegisterNumber,
    });

    if (existingRegisterNumber) {
      return res.status(400).json({
        message: "A student with this register number already exists",
      });
    }

    const existingEmail = await User.findOne({
      email: cleanEmail,
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "A student with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(cleanRegisterNumber, 10);

    const student = new User({
      name: cleanName,
      registerNumber: cleanRegisterNumber,
      email: cleanEmail,
      password: hashedPassword,
      role: "student",
      year,
    });

    await student.save();

    return res.status(201).json({
      message: "Student added successfully",
      student: {
        id: student._id,
        name: student.name,
        registerNumber: student.registerNumber,
        email: student.email,
        year: student.year,
        role: student.role,
      },
    });
  } catch (error) {
    console.error("Add Student Error:", error);

    return res.status(500).json({
      message: "Failed to add student",
      error: error.message,
    });
  }
};

// ======================================================
// GET ALL STUDENTS
// ======================================================
const getStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
    })
      .select("name registerNumber email year role createdAt")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      students,
    });
  } catch (error) {
    console.error("Get Students Error:", error);

    return res.status(500).json({
      message: "Failed to fetch students",
      error: error.message,
    });
  }
};

// ======================================================
// DELETE STUDENT
// ======================================================
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "Student ID is required",
      });
    }

    const student = await User.findOneAndDelete({
      _id: id,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    return res.status(200).json({
      message: "Student deleted successfully",
    });
  } catch (error) {
    console.error("Delete Student Error:", error);

    return res.status(500).json({
      message: "Failed to delete student",
      error: error.message,
    });
  }
};

// ======================================================
// PROMOTE STUDENT: I MCA TO II MCA
// ======================================================
const promoteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await User.findOne({
      _id: id,
      role: "student",
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found",
      });
    }

    if (student.year !== "I MCA") {
      return res.status(400).json({
        message: "Only I MCA students can be promoted to II MCA",
      });
    }

    student.year = "II MCA";

    await student.save();

    return res.status(200).json({
      message: "Student promoted to II MCA successfully",
      student: {
        id: student._id,
        name: student.name,
        registerNumber: student.registerNumber,
        year: student.year,
      },
    });
  } catch (error) {
    console.error("Promote Student Error:", error);

    return res.status(500).json({
      message: "Failed to promote student",
    });
  }
};

// ======================================================
// EXPORT ALL CONTROLLERS
// ======================================================
module.exports = {
  registerUser,
  loginUser,
  addStudent,
  getStudents,
  deleteStudent,
  promoteStudent,
};
