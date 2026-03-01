
    import { createPiece, PieceAuth } from "@activepieces/pieces-framework";



    export const abuksPiece = createPiece({
      displayName: "Abuks-piece",
      auth: PieceAuth.None(),
      minimumSupportedRelease: '0.36.1',
      logoUrl: "https://cdn.activepieces.com/pieces/abuks-piece.png",
      authors: [],
      actions: [],
      triggers: [],
    });
    