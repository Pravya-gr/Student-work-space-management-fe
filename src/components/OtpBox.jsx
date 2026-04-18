import { useState } from "react";

export default function OtpBox({ onVerify }) {
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState("");

  const sendOtp = () => {
    setSent(true);
    alert("OTP sent to registered phone number");
  };

  const verifyOtp = () => {
    if (otp === "1234") {   // dummy OTP
      alert("OTP Verified");
      onVerify();
    } else {
      alert("Invalid OTP");
    }
  };

  return (
    <>
      <input
        placeholder="Enter OTP"
        onChange={(e) => setOtp(e.target.value)}
      />

      {!sent ? (
        <button type="button" onClick={sendOtp}>
          Send OTP
        </button>
      ) : (
        <button type="button" onClick={verifyOtp}>
          Verify OTP
        </button>
      )}
    </>
  );
}
