import { PieceType } from './enums/PieceType.js';
import { PieceColor } from './enums/PieceColor.js';
import { Piece as PieceClass } from './entities/Piece.js';

const DR = [-1, -1, -1, 0, 0, 1, 1, 1];
const DC = [-1, 0, 1, -1, 1, -1, 0, 1];

/**
 * @param {import('./Board.js').Board} board
 * @param {number} r
 * @param {number} c
 * @param {string} byColor
 */
export function isSquareAttacked(board, r, c, byColor) {
  for (let fr = 0; fr < 8; fr++) {
    for (let fc = 0; fc < 8; fc++) {
      const p = board.get(fr, fc);
      if (!p || p.color !== byColor) continue;
      if (canAttackFrom(board, fr, fc, r, c, p)) return true;
    }
  }
  return false;
}

function canAttackFrom(board, fr, fc, tr, tc, piece) {
  const dr = tr - fr;
  const dc = tc - fc;
  const target = board.get(tr, tc);
  const occ = target != null;

  switch (piece.type) {
    case PieceType.PAWN: {
      const dir = piece.color === PieceColor.WHITE ? -1 : 1;
      return tr === fr + dir && Math.abs(tc - fc) === 1;
    }
    case PieceType.KNIGHT: {
      const ad = Math.abs(dr);
      const bd = Math.abs(dc);
      return (ad === 2 && bd === 1) || (ad === 1 && bd === 2);
    }
    case PieceType.KING:
      return Math.abs(dr) <= 1 && Math.abs(dc) <= 1 && (dr !== 0 || dc !== 0);
    case PieceType.ROOK:
      return lineClear(board, fr, fc, tr, tc, true, false);
    case PieceType.BISHOP:
      return lineClear(board, fr, fc, tr, tc, false, true);
    case PieceType.QUEEN:
      return lineClear(board, fr, fc, tr, tc, true, true);
    default:
      return false;
  }
}

function lineClear(board, fr, fc, tr, tc, rook, bishop) {
  const dr = tr - fr;
  const dc = tc - fc;
  if (dr === 0 && dc === 0) return false;
  const sdr = dr === 0 ? 0 : dr / Math.abs(dr);
  const sdc = dc === 0 ? 0 : dc / Math.abs(dc);
  const straight = dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc);
  if (!straight) return false;
  if (dr === 0 || dc === 0) {
    if (!rook) return false;
  } else {
    if (!bishop) return false;
  }
  let r = fr + sdr;
  let c = fc + sdc;
  while (r !== tr || c !== tc) {
    if (board.get(r, c)) return false;
    r += sdr;
    c += sdc;
  }
  return true;
}

/**
 * Pseudo-legal moves (may leave own king in check)
 * @returns {{fromR:number,fromC:number,toR:number,toC:number,promotion?: string}[]}
 */
export function generatePseudoLegalMoves(board, color) {
  const moves = [];
  for (let fr = 0; fr < 8; fr++) {
    for (let fc = 0; fc < 8; fc++) {
      const p = board.get(fr, fc);
      if (!p || p.color !== color) continue;
      moves.push(...pseudoMovesForPiece(board, fr, fc, p));
    }
  }
  return moves;
}

function pseudoMovesForPiece(board, fr, fc, p) {
  const out = [];
  switch (p.type) {
    case PieceType.PAWN:
      return pawnMoves(board, fr, fc, p);
    case PieceType.KNIGHT:
      for (const [dr, dc] of [
        [-2, -1],
        [-2, 1],
        [-1, -2],
        [-1, 2],
        [1, -2],
        [1, 2],
        [2, -1],
        [2, 1]
      ]) {
        addIfValid(board, out, fr, fc, fr + dr, fc + dc, p.color);
      }
      return out;
    case PieceType.KING:
      for (let i = 0; i < 8; i++) {
        addIfValid(board, out, fr, fc, fr + DR[i], fc + DC[i], p.color);
      }
      return out;
    case PieceType.ROOK:
      return slideMoves(board, fr, fc, p.color, true, false);
    case PieceType.BISHOP:
      return slideMoves(board, fr, fc, p.color, false, true);
    case PieceType.QUEEN:
      return slideMoves(board, fr, fc, p.color, true, true);
    default:
      return out;
  }
}

function addIfValid(board, out, fr, fc, tr, tc, color) {
  if (tr < 0 || tr > 7 || tc < 0 || tc > 7) return;
  const t = board.get(tr, tc);
  if (t && t.color === color) return;
  out.push({ fromR: fr, fromC: fc, toR: tr, toC: tc });
}

function pawnMoves(board, fr, fc, p) {
  const out = [];
  const dir = p.color === PieceColor.WHITE ? -1 : 1;
  const startRank = p.color === PieceColor.WHITE ? 6 : 1;
  const pr = fr + dir;
  if (pr >= 0 && pr <= 7 && !board.get(pr, fc)) {
    pushPawnAdvance(out, fr, fc, pr, fc, p.color);
    if (fr === startRank) {
      const pr2 = fr + 2 * dir;
      if (!board.get(pr2, fc)) out.push({ fromR: fr, fromC: fc, toR: pr2, toC: fc });
    }
  }
  for (const dc of [-1, 1]) {
    const tr = fr + dir;
    const tc = fc + dc;
    if (tr < 0 || tr > 7 || tc < 0 || tc > 7) continue;
    const cap = board.get(tr, tc);
    if (cap && cap.color !== p.color) pushPawnAdvance(out, fr, fc, tr, tc, p.color);
  }
  return out;
}

function pushPawnAdvance(out, fr, fc, tr, tc, color) {
  if (tr === 0 || tr === 7) {
    for (const promotion of [PieceType.QUEEN, PieceType.ROOK, PieceType.BISHOP, PieceType.KNIGHT]) {
      out.push({ fromR: fr, fromC: fc, toR: tr, toC: tc, promotion });
    }
  } else {
    out.push({ fromR: fr, fromC: fc, toR: tr, toC: tc });
  }
}

function slideMoves(board, fr, fc, color, rook, bishop) {
  const out = [];
  for (let i = 0; i < 8; i++) {
    const sdr = DR[i];
    const sdc = DC[i];
    if (sdr !== 0 && sdc !== 0 && !bishop) continue;
    if (sdr !== 0 && sdc === 0 && !rook) continue;
    if (sdr === 0 && sdc !== 0 && !rook) continue;
    let r = fr + sdr;
    let c = fc + sdc;
    while (r >= 0 && r <= 7 && c >= 0 && c <= 7) {
      const t = board.get(r, c);
      if (!t) {
        out.push({ fromR: fr, fromC: fc, toR: r, toC: c });
      } else {
        if (t.color !== color) out.push({ fromR: fr, fromC: fc, toR: r, toC: c });
        break;
      }
      r += sdr;
      c += sdc;
    }
  }
  return out;
}

/**
 * @param {import('./Board.js').Board} board
 * @param {string} color
 */
export function isInCheck(board, color) {
  const k = board.findKing(color);
  if (!k) return false;
  const opp = color === PieceColor.WHITE ? PieceColor.BLACK : PieceColor.WHITE;
  return isSquareAttacked(board, k.r, k.c, opp);
}

/**
 * @param {import('./Board.js').Board} board
 * @param {string} forColor
 */
export function generateLegalMoves(board, forColor) {
  const pseudo = generatePseudoLegalMoves(board, forColor);
  const legal = [];
  for (const m of pseudo) {
    const nb = board.clone();
    applyMove(nb, m);
    if (!isInCheck(nb, forColor)) legal.push(m);
  }
  return legal;
}

/** Mutates board */
export function applyMove(board, m) {
  const piece = board.get(m.fromR, m.fromC);
  if (!piece) return;
  board.set(m.fromR, m.fromC, null);
  let placed = piece;
  if (piece.type === PieceType.PAWN && m.promotion) {
    placed = new PieceClass(m.promotion, piece.color);
  }
  placed.hasMoved = true;
  board.set(m.toR, m.toC, placed);
}
