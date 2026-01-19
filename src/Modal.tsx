import { styles } from "./styles.ts";
import fail from "../public/fail.jpeg"
import billy from "../public/Billy.webp"

interface ModalProps {
  winner: "Player" | "Computer" | null
  player: number
  computer: number
  closeModal: () => void
  handleReset: () => void
}

export const Modal = ({
                        winner,
                        player,
                        computer,
                        closeModal,
                        handleReset
                      }: ModalProps) => {
  return (
    <div style={styles.backdrop} role="dialog" aria-modal="true">
      <div style={styles.modal}>
        <h2 style={{ margin: 0 }}>Game Over</h2>
        <p style={{ margin: "10px 0 14px", lineHeight: 1.35 }}>
          Winner: <b>{winner}</b>
          <br/>
          Final score — Player: <b>{player}</b>, Computer: <b>{computer}</b>
        </p>
        <img src={player ? billy : fail} alt='fail'
             style={{ display: "block", margin: "0 auto 20px" }}/>
        <div
          style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={closeModal} style={styles.buttonSecondary}>
            Close
          </button>
          <button onClick={handleReset} style={styles.button}>
            Play again
          </button>
        </div>
      </div>
    </div>
  )
}