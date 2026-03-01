
    import { createPiece, PieceAuth } from "@activepieces/pieces-framework";
import { matchRecords } from "./lib/actions/match-record";
import { processExcelFile } from "./lib/actions/process-excel-file";
import { getResultFile } from "./lib/actions/get-result-file";

    export const iclReconEngine = createPiece({
      displayName: "Icl-recon-engine",
      auth: PieceAuth.None(),
      minimumSupportedRelease: '0.36.1',
      logoUrl: "https://cdn.activepieces.com/pieces/icl-recon-engine.png",
      authors: ['TechGen Africa'],
      actions: [matchRecords,processExcelFile,getResultFile],
      triggers: [],
    });
    