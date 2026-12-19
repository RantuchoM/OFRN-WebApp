import React from "react";

/** «Audición con orquesta» / «Audición sin orquesta» con «con» o «sin» subrayado. */
export default function AudicionLabel({ conOrquesta, corta = false }) {
  const palabra = conOrquesta ? "con" : "sin";
  return (
    <>
      {corta ? null : "Audición "}
      <span className="underline underline-offset-2">
        {corta ? palabra.charAt(0).toUpperCase() + palabra.slice(1) : palabra}
      </span>{" "}
      orquesta
    </>
  );
}
