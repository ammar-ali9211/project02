import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerAxiosFunction, roleHomePath, saveSession } from "../Services/AuthApi.js";

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    university: "",
    division: "A",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await registerAxiosFunction(form);
      saveSession(data.token, data.user);
      navigate(roleHomePath(data.user.role));
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <h1 className="mb-4">Register</h1>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label" htmlFor="name">Name</label>
              <input id="name" name="name" className="form-control" value={form.name} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" className="form-control" value={form.email} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="password">Password</label>
              <input id="password" name="password" type="password" className="form-control" value={form.password} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="university">University</label>
              <input id="university" name="university" className="form-control" value={form.university} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="division">Academic Division</label>
              <select id="division" name="division" className="form-select" value={form.division} onChange={handleChange}>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary w-100">
              Register
            </button>
          </form>
          <p className="mt-3">
            Already registered? <Link to="/sign-in">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
