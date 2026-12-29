import emotion from "@emotion/styled";
import { createRoot } from "react-dom/client";
import styled from "styled-components";
import "./tokens.css";

const theme = { radius: "12px", odd: "13px" };
const base = "background: #e4e9f7; margin-bottom: 8px; padding: var(--space-md);";

const ScTheme = styled.div`${base} border-radius: ${theme.radius};`;
const ScOdd = styled.div`${base} border-radius: ${theme.odd};`;
const ScLinked = styled.div`${base} border-radius: var(--radius-lg);`;
const EmTheme = emotion.div`${base} border-radius: ${theme.radius};`;
const EmOdd = emotion.div({ background: "#e4e9f7", marginBottom: 8, padding: "var(--space-md)", borderRadius: theme.odd });
const EmLinked = emotion.div`${base} border-radius: var(--radius-lg);`;

createRoot(document.getElementById("root")).render(
  <main style={{ width: 320, padding: "var(--space-lg)" }}>
    <ScTheme data-testid="sc-theme">sc theme</ScTheme>
    <ScOdd data-testid="sc-odd">sc odd</ScOdd>
    <ScLinked data-testid="sc-linked">sc linked</ScLinked>
    <EmTheme data-testid="em-theme">em theme</EmTheme>
    <EmOdd data-testid="em-odd">em odd</EmOdd>
    <EmLinked data-testid="em-linked">em linked</EmLinked>
  </main>,
);
