import express from "express"
import mongoose from "mongoose"
import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from "url"
import whatsappRoutes from "./routes/whatsapp.js"
import authRoutes from "./routes/auth.js"

dotenv.config();

const app = express()
const __dirname = path.dirname(fileURLToPath(import.meta.url))

app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))
app.use("/api/whatsapp", whatsappRoutes)
app.use("/api/auth", authRoutes)

app.get("/", (req, res)=> {
    res.sendFile(path.join(__dirname, "public", "index.html"));
})

const connectDB = async ()=> {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log("DB Connected")
    } catch (error) {
        console.log(error.message)
    }
}

connectDB();

const port = process.env.PORT || 8000;

app.listen(port, ()=> {
    console.log(`Server is running on port ${port}`)
})