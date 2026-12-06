import { useStore } from "../store";
export default function Arabic({ children, size = 1, className = "", ...rest }) {
  const s = useStore().settings.size;
  return <span dir="rtl" lang="ar" className={"ar " + className} style={{ fontSize: `calc(${size}em * ${s})` }} {...rest}>{children}</span>;
}
