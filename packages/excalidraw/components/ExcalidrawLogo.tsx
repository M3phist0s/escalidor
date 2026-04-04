import "./ExcalidrawLogo.scss";

const LogoIcon = () => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="ExcalidrawLogo-icon"
  >
    {/* Shield outline */}
    <path
      d="M20 2 L34 7 V20 C34 28 28 34 20 38 C12 34 6 28 6 20 V7 Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Inner shield panel */}
    <path
      d="M20 5 L31 9 V20 C31 26.5 26 31.5 20 34.8 C14 31.5 9 26.5 9 20 V9 Z"
      fill="none"
      stroke="#0D1F42"
      strokeWidth="0.8"
      strokeLinejoin="round"
      opacity="0.6"
    />
    {/* Sword pommel */}
    <circle cx="20" cy="9.5" r="1.4" fill="#0D1F42" />
    {/* Sword guard (crossbar) */}
    <rect x="15.5" y="11.2" width="9" height="1.6" rx="0.4" fill="#0D1F42" />
    {/* Sword blade */}
    <path
      d="M20 13 L21.2 13 L20 29 L18.8 13 Z"
      fill="#0D1F42"
      stroke="#0D1F42"
      strokeWidth="0.3"
      strokeLinejoin="round"
    />
  </svg>
);

const LogoText = () => (
  <svg
    viewBox="0 0 450 55"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    className="ExcalidrawLogo-text"
  >
    <text
      x="0"
      y="42"
      fill="currentColor"
      fontFamily='Georgia, "Times New Roman", serif'
      fontSize="46"
      fontWeight="700"
      letterSpacing="6"
    >
      ESCALIDOR
    </text>
  </svg>
);

type LogoSize = "xs" | "small" | "normal" | "large" | "custom" | "mobile";

interface LogoProps {
  size?: LogoSize;
  withText?: boolean;
  style?: React.CSSProperties;
  /**
   * If true, the logo will not be wrapped in a Link component.
   * The link prop will be ignored as well.
   * It will merely be a plain div.
   */
  isNotLink?: boolean;
}

export const ExcalidrawLogo = ({
  style,
  size = "small",
  withText,
}: LogoProps) => {
  return (
    <div className={`ExcalidrawLogo is-${size}`} style={style}>
      <LogoIcon />
      {withText && <LogoText />}
    </div>
  );
};
