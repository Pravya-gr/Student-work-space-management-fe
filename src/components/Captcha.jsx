import { useEffect, useState } from "react";

export default function Captcha({ onVerify, trigger }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    setA(Math.floor(Math.random() * 10));
    setB(Math.floor(Math.random() * 10));
    setAnswer("");
    onVerify(false);
  }, [trigger]);

  useEffect(() => {
    if (parseInt(answer) === a + b) {
      onVerify(true);
    } else {
      onVerify(false);
    }
  }, [answer, a, b]);

  return (
    <div>
      <p>{a} + {b} = ?</p>
      <input
        placeholder="Enter answer"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
      />
    </div>
  );
}