const express = require('express')
const dotenv = require('dotenv')
const userRoutes = require("./Routes/UserRoutes")
const authRoutes = require("./Routes/authRoutes");
const postRoutes = require("./Routes/postRoutes");
const commentRoutes = require("./Routes/commentRoutes");
const adminMiddleware = require("./middleware/adminMiddleware");
const mongoose = require("mongoose");
const cors = require("cors")
const app = express()
dotenv.config()
app.use(express.json())
app.use(cors())

app.use("/api/users", adminMiddleware, userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);


mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("data base is connected .....");
        app.listen(process.env.PORT, () => {
            console.log(`Server Running on http://localhost:${process.env.PORT}`)
        })
    })
    .catch(error => {
        console.log(error)
    });





