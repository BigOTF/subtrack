import { getAuth } from "@/lib/auth";
const handlers = getAuth()?.handler();
function disabled() {
  return Response.json(
    { message: "Authentication is not configured" },
    { status: 503 },
  );
}
export const GET = handlers?.GET ?? disabled;
export const POST = handlers?.POST ?? disabled;
