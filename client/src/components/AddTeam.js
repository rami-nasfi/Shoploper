import React, { useState, useEffect, useContext, useCallback } from "react";
import emailjs from "emailjs-com";
import { toast } from "react-toastify";

import { useStoreID } from "../App";
import Team from "./Team";
import api, { getErrorMessage } from "../utils/api";

const CHARSET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*?";

// crypto gives numbers that cannot be guessed, unlike Math.random
const generatePassword = (length = 12) =>
  Array.from(crypto.getRandomValues(new Uint32Array(length)), (number) => CHARSET[number % CHARSET.length]).join("");

const AddTeam = () => {
  const { storeID } = useContext(useStoreID);
  const [teams, setTeams] = useState([]);
  const [formData, setFormData] = useState({ name: "", email: "" });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const fetchTeams = useCallback(async () => {
    try {
      const res = await api.get(`/user/store/${storeID}`);
      setTeams(res.data.users);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }, [storeID]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const password = generatePassword();
    try {
      await api.post("/user/staff", { ...formData, password, storeID });
    } catch (error) {
      return toast.error(getErrorMessage(error));
    }

    try {
      // The new member receives his password by email
      await emailjs.send("service_6fh9lyr", "template_qjhwsi2", { ...formData, password, storeID }, "_zXp3UHlraCXBEQ1O");
      toast.success("Staff member added, the password was sent by email");
    } catch (error) {
      toast.warning(`Staff member added, but the email was not sent. Password: ${password}`, { autoClose: false });
    }
    setFormData({ name: "", email: "" });
    fetchTeams();
  };

  useEffect(() => {
    if (storeID) fetchTeams();
  }, [storeID, fetchTeams]);

  return (
    <div className="container ">
      <div className=" container d-flex flex-column w-100 border rounded p-4">
        <h3>Team</h3>
        <div className="mb-3">
          <form onSubmit={handleSubmit}>
            <div className="row mb-2">
              <div className="col-6">
                <label>Name:</label>
                <input className="form-control" type="text" name="name" required value={formData.name} onChange={handleChange} />
              </div>
              <div className="col-6">
                <label>Email:</label>
                <input className="form-control" type="email" name="email" required value={formData.email} onChange={handleChange} />
              </div>
            </div>
            <button className="btn btn-primary" type="submit">
              Add
            </button>
          </form>
        </div>
        <Team fetchTeams={fetchTeams} teams={teams} />
      </div>
    </div>
  );
};

export default AddTeam;
