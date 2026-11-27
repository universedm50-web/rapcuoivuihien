"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { SmartQuoteEstimator } from "../SmartQuoteEstimator";

export function HomeEstimatorBridge() {
  const params = useSearchParams();
  const addService = params.get("add");
  const pkg = params.get("package");

  return (
    <SmartQuoteEstimator
      id="du-toan"
      initialServiceSlugOrId={addService}
      initialPackageId={pkg}
    />
  );
}
