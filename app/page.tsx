import Game from "./Game";
import Login from "../components/Login";
import { authenticated } from "./session";
import "./entry.css";
import "./sky.css";
export default async function Page() {
  return (await authenticated()) ? <Game /> : <Login />;
}
