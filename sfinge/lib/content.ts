import { products } from "./catalog";
const descriptions: Record<string, string> = {
  "v29-pro":
    "Duas baterias de lítio inclusas para trajetos de até 120 km. A V29 Pro combina câmbio Shimano de sete marchas, freios hidráulicos e um banco separado para o garupa.",
  n10: "A N10 traz bateria removível, painel com indicador de carga e cesto dianteiro. O encosto para o garupa e a suspensão dupla completam o conjunto.",
  "v10-max-s":
    "Com pneus de 20 x 4 polegadas e sete marchas Shimano, a V10 Max S traz freios hidráulicos nas duas rodas e entrada para carregar o celular.",
  x18: "A X18 Pro reúne marcha à ré para manobras, bateria removível e banco com encosto para o garupa. O painel digital conta com Bluetooth.",
  "v8-pro":
    "A V8 Pro tem sete marchas Shimano, pneus largos e suspensão dianteira e traseira. O painel digital permite acompanhar a distância de cada percurso.",
  "v9-max":
    "Para quem pedala com garupa, a V9 Max oferece banco e pedaleira para o passageiro. O conjunto inclui freios a disco hidráulicos e setas dianteiras e traseiras.",
  "v20-mini":
    "Com rodas de 16 polegadas, a V20 Mini é a compacta da linha. Tem suspensão hidráulica, sete marchas e conexão com aplicativo para Android e iOS.",
  c3: "A C3 tem bateria portátil de 48 V e 24 Ah. Com 800 W, oferece autonomia de até 60 km e conta com alarme e modo Park.",
  x13: "A X13 combina marcha à ré, farol alto e baixo e freios a disco hidráulicos nas duas rodas. O banco tem espaço para garupa e encosto.",
  n5: "O cesto dianteiro e o porta-treco da N5 deixam os objetos do dia a dia ao alcance da mão. O painel digital mostra o percentual de carga da bateria.",
  x16: "A X16 conta com motor de 1.000 W e bateria de lítio removível. A autonomia informada é de 50 a 60 km.",
  triciclo:
    "O T3 tem três bancos, apoio para os braços, dois baús e uma cestinha. A marcha à ré ajuda nas manobras e a bateria é removível.",
};
export function contentDefaults() {
  return {
    home: {
      rideImage: "",
      poster: "",
      newsImage: "",
      supportImage: "",
      rideText: "",
      featured: ["v29-pro", "n10", "v10-max-s", "x18", "v20-mini", "triciclo"],
      mission:
        "Ajudar cada pessoa a escolher um veículo elétrico que faça sentido para o seu percurso, a distância que percorre e o que precisa levar.",
      vision:
        "Tornar a mobilidade elétrica parte da rotina de mais pessoas no Rio de Janeiro, com orientação na escolha e suporte perto de casa.",
      values:
        "Escutar antes de recomendar, explicar as características de cada modelo e acompanhar o cliente depois da entrega.",
    },
    profile: {
      address: "Av. Central Ewerton Xavier, 2371, Centro Commerciale Itaipu, Niterói - RJ, CEP 24342-310",
      hours: "",
      email: "",
      video: "",
      careers: "",
      testRide: false,
      about:
        "Da bicicleta compacta ao triciclo de três lugares, a Sfinge oferece opções para diferentes trajetos. Nossa equipe ajuda você a escolher pela autonomia, pelo espaço para garupa e pelo tipo de bateria.",
    },
    pages: Object.fromEntries(
      products.map((p) => [
        p.id,
        {
          description: descriptions[p.id],
          photos: [] as string[],
          colors: p.id === "c3" ? "Preto, azul e branco" : "",
        },
      ]),
    ),
  };
}
export function videoId(value: string) {
  try {
    const url = new URL(value);
    const id =
      url.hostname === "youtu.be"
        ? url.pathname.slice(1)
        : ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(
              url.hostname,
            )
          ? url.pathname === "/watch"
            ? url.searchParams.get("v")
            : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)$/)?.[1]
          : "";
    return id && /^[\w-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}
