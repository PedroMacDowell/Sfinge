import "server-only";
import * as oidc from "openid-client";
import { siteOrigin } from "./settings";

export const returnPath = "/api/acesso/google/retorno";

let client: Promise<oidc.Configuration> | undefined;
function google() {
  client ??= oidc
    .discovery(
      new URL("https://accounts.google.com"),
      process.env.GOOGLE_CLIENT_ID!,
      process.env.GOOGLE_CLIENT_SECRET!,
      undefined,
      // Confere também a assinatura do token com as chaves públicas do Google.
      { execute: [oidc.enableNonRepudiationChecks] },
    )
    .catch((error) => {
      client = undefined;
      throw error;
    });
  return client;
}

export type Flow = { state: string; nonce: string; verifier: string };

export async function beginLogin() {
  const flow: Flow = {
    state: oidc.randomState(),
    nonce: oidc.randomNonce(),
    verifier: oidc.randomPKCECodeVerifier(),
  };
  const url = oidc.buildAuthorizationUrl(await google(), {
    redirect_uri: siteOrigin() + returnPath,
    scope: "openid email",
    state: flow.state,
    nonce: flow.nonce,
    code_challenge: await oidc.calculatePKCECodeChallenge(flow.verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return { flow, url };
}

/** Troca o código do Google pela identidade. Falha se algo não conferir. */
export async function finishLogin(search: string, flow: Flow) {
  const tokens = await oidc.authorizationCodeGrant(
    await google(),
    new URL(returnPath + search, siteOrigin()),
    {
      expectedState: flow.state,
      expectedNonce: flow.nonce,
      pkceCodeVerifier: flow.verifier,
      idTokenExpected: true,
    },
  );
  const claims = tokens.claims();
  if (!claims || typeof claims.email !== "string")
    throw new Error("O Google não informou o e-mail.");
  return {
    googleId: claims.sub,
    email: claims.email.toLowerCase(),
    verified: claims.email_verified === true,
  };
}
