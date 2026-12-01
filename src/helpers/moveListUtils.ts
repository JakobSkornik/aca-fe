import { Move } from '@/types/chess/Move'
import {
  calculateScoreDiff,
  classifyMove,
  applyMoveClassification,
} from '@/helpers/commentator/utils'

/**
 * Utility functions for managing a 2D move list structure where:
 * - moveList[idx][0] contains the mainline move
 * - moveList[idx][1...n] contains the PV moves for that position
 * - PV moves for position idx are stored at the same index idx (before-move PV)
 */

export class MoveListItem {
  move: Move
  pv1: Move[]
  pv2: Move[]

  constructor(move: Move, pv1: Move[] = [], pv2: Move[] = []) {
    this.move = move
    this.pv1 = pv1
    this.pv2 = pv2
  }
}

export class MoveList {
  moves: MoveListItem[]

  constructor(moves: MoveListItem[] = []) {
    this.moves = moves
  }

  // === Core Move List Operations ===

  /**
   * Gets the mainline move at the specified index with safety checks
   */
  getMainlineMove(index: number | undefined): Move[] {
    if (index === undefined || index < 0 || index >= this.moves.length) {
      return []
    }
    return this.moves.slice(0, index + 1).map((move) => move.move)
  }

  /**
   * Gets the mainline move at a specific index
   */
  getMoveAtIndex(index: number): Move | null {
    if (index < 0 || index >= this.moves.length) {
      return null
    }
    return this.moves[index].move
  }

  /**
   * Finds the index of a move by its ID with safety checks
   */
  getMoveIdxById(id: number): number {
    if (id === undefined || id === null) {
      return -1
    }

    let result = this.moves.findIndex((move) => move.move.id === id)
    if (result !== -1) return result

    result = this.moves.findIndex((move) => move.pv1.find((pv) => pv.id === id))
    if (result !== -1) return result

    result = this.moves.findIndex((move) => move.pv2.find((pv) => pv.id === id))
    return result
  }

  // === Add/Update Operations ===

  /**
   * Adds a move to the move list with safety checks
   */
  addMove(move: Move, pv1: Move[] = [], pv2: Move[] = []): void {
    if (!move) {
      throw new Error('Cannot add null or undefined move')
    }
    this.moves.push(new MoveListItem(move, pv1, pv2))
  }

  /**
   * Applies move classifications to all moves in the list
   */
  applyClassificationsToAllMoves(): void {
    for (let i = 1; i < this.moves.length; i++) {
      const currentMove = this.getMoveAtIndex(i)
      const previousMove = this.getMoveAtIndex(i - 1)
      if (currentMove && previousMove) {
        // The backend's key-moment classification (incl. brilliant/best-move and
        // decisive-position suppression) is authoritative; only fall back to the
        // score-based heuristic when no backend annotation was supplied.
        if (currentMove.annotation) continue
        const scoreDiff = calculateScoreDiff(currentMove, previousMove, i)
        const classification = classifyMove(scoreDiff, currentMove)
        const updatedMove = applyMoveClassification(currentMove, classification)

        // Update the move in the move list
        this.updateMainlineMove(i, updatedMove)
      }
    }
  }

  /**
   * Updates the mainline move at the specified index with safety checks
   */
  updateMainlineMove(index: number, move: Move): void {
    if (index < 0 || index >= this.moves.length) {
      throw new Error(
        `Invalid index: ${index}. Move list length: ${this.moves.length}`,
      )
    }
    if (!move) {
      throw new Error('Cannot update with null or undefined move')
    }
    this.moves[index].move = move
  }

  // === Search Operations ===

  /**
   * Finds move index by ID with safety checks
   */
  findMoveIndexById(id: number): number {
    return this.getMoveIdxById(id)
  }

  // === Utility Operations ===

  /**
   * Gets the total number of mainline moves
   */
  getMainlineMoveCount(): number {
    return this.moves.filter((item) => item.move).length
  }

  /**
   * Gets all mainline moves as a simple Move[] array
   */
  getMainlineMoves(): Move[] {
    return this.moves
      .map((item) => item.move)
      .filter((move) => move !== undefined)
  }

  // === Component Helper Operations ===

  /**
   * Gets the current move position (FEN) safely
   */
  getCurrentPosition(index: number): string | null {
    const move = this.getMoveAtIndex(index)
    return move?.position || null
  }

  /**
   * Gets position for any move index, including -1 for starting position
   */
  getPositionForIndex(index: number): string {
    if (index < 0) {
      return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    }
    return (
      this.getCurrentPosition(index) ||
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    )
  }
}
