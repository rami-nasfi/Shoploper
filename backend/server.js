require("dotenv").config();
const app = require("./app");
const connectDB = require("./Connection");

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
connectDB();
