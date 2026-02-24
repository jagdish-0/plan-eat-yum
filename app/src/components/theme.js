"use client";
import React, { useState, useEffect, createContext } from "react";
import Header from "./header";
import Footer from "./footer";
import { init } from "aos";
import "../scss/global.scss";

export const UiActions = {
  width: "UI/WIDTH",
  Height: "UI/HEIGHT",
  Scroll: "UI/SCROLL",
  HeaderSize: "UI/HEADER-SIZE",
  FooterSize: "UI/FOOTER-SIZE",
  HeaderActive: "UI/HEADER-ACTIVE",
  Scrolled: "UI/SCROLLED",
  Top: "UI/TOP",
};

export const ThemeContext = createContext({
  ui: {
    width: typeof window !== "undefined" ? window.innerwidth : 0,
    Height: typeof window !== "undefined" ? window.innerHeight : 0,
    Scroll: typeof window !== "undefined" ? window.scrollY : 0,
    HeaderSize: 0,
    FooterSize: 0,
    HeaderActive: false,
    Scrolled: false,
    Top: 0,
    disptach: (action, value) => {},
  },
});
export default function Theme({ children }) {
  const [Width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 0
  );
  const [Height, setHeight] = useState(
    typeof window !== "undefined" ? window.innerHeight : 0
  );
  const [Scroll, setScroll] = useState(
    typeof window !== "undefined" ? window.scrollY : 0
  );
  const [HeaderSize, setHeaderSize] = useState(0);
  const [FooterSize, setFooterSize] = useState(0);
  const [Scrolled, setScrolled] = useState(false);
  const [HeaderActive, setHeaderActive] = useState(false);
  const [Top, setTop] = useState(0);

  useEffect(() => {
    setScrolled(Scroll > 150);
  }, [Scroll]);

  useEffect(() => {
    window.addEventListener("scroll", () => {
      setScroll(window.scrollY);
    });
    window.addEventListener("resize", () => {
      setWidth(window.innerWidth);
      setHeight(window.innerHeight);
    });
    init({ delay: 500, duration: 1000 });
  }, []);

  const uiDispatch = (action, value) => {
    switch (action) {
      case UiActions.HeaderSize:
        setHeaderSize(value);
        break;
      case UiActions.FooterSize:
        setFooterSize(value);
        break;
      case UiActions.HeaderActive:
        setHeaderActive(value);
        break;
      case UiActions.Top:
        setTop(value);
        break;
      default:
        break;
    }
  };

  const value = {
    ui: {
      Width,
      Height,
      Scroll,
      HeaderSize,
      FooterSize,
      Scrolled,
      HeaderActive,
      Top,
      dispatch: uiDispatch,
    },
  };
  return (
    <ThemeContext.Provider value={value}>
      <Header />
      <div
        onClick={HeaderActive ? () => setHeaderActive(false) : null}
        style={{
          minHeight: Height - FooterSize - (HeaderSize + Top),
          paddingTop: HeaderSize,
        }}
      >
        {children}
      </div>
      <Footer />
    </ThemeContext.Provider>
  );
}
