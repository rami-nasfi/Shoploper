// Gives or removes the admin rights of the platform:
//   npm run admin -- name@example.com
//   npm run admin -- name@example.com --remove
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/userModel");

const [email, option] = process.argv.slice(2);

const run = async () => {
  if (!email) throw new Error("Write the email of the account");
  await mongoose.connect(process.env.MONGODB_URI);
  const { matchedCount } = await User.updateOne({ email: email.toLowerCase() }, { platformAdmin: option !== "--remove" });
  console.log(matchedCount ? "Done" : "No account has this email");
};

run()
  .catch((error) => console.error(error.message))
  .finally(() => mongoose.disconnect());
