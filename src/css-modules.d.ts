declare module '*/index.css';

declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}
