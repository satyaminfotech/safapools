import { env } from "cloudflare:workers";
import { handle } from "../../src/server";
export const dynamic = "force-dynamic";
export function GET(req: Request){return handle(req,env)}
export function POST(req: Request){return handle(req,env)}
