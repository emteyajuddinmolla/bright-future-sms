"use client";

import { useEffect } from "react";
import Head from "next/head";

export default function Home() {
  useEffect(() => {
    // Meta refresh fallback for static export where client-side router
    // cannot perform a server redirect.
    if (typeof window !== "undefined") {
      window.location.replace("/bright-future-sms/login/");
    }
  }, []);

  return (
    <>
      <Head>
        <meta charSet="utf-8" />
        <meta httpEquiv="refresh" content="0;url=/bright-future-sms/login/" />
        <title>Redirecting…</title>
      </Head>
      <body>
        <p>
          Redirecting to{" "}
          <a href="/bright-future-sms/login/">sign in</a>…
        </p>
      </body>
    </>
  );
}
