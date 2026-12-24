import { useState } from "react";
import { Pause, Play } from "lucide-react";
import "./christmas.css";

export default function ChristmasMarquee() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="mpf-christmas" data-paused={paused}>
      <span className="visually-hidden">Merry Christmas from My Property Fact</span>
      <div className="mpf-christmas__window" aria-hidden="true">
        <div
          className="mpf-christmas__track"
          style={{ animationPlayState: paused ? "paused" : "running" }}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i}>
              Merry Christmas <small>from My Property Fact</small>
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-label={paused ? "Play Christmas animations" : "Pause Christmas animations"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>
  );
}
