import React from "react";
import { plural } from "../utils/format";

const VisitorsNow = ({ count }) => (
  <span className="now" data-on={count > 0}>
    <i aria-hidden="true" />
    {plural(count, "visitor")} now
  </span>
);

export default VisitorsNow;
