# Air Piano

Air Piano is an interactive web application that lets you play piano notes in real-time using hand tracking directly in your browser.

Built with React, Vite, Tailwind CSS, MediaPipe Hands, and the Web Audio API.

## Features

- **Dual-Hand Note Mapping**: Play up to 10 notes using both hands independently.
  - **Left Hand (Piano Notes)**: 1 finger = C, 2 = D, 3 = E, 4 = F, 5 = G
  - **Right Hand (Piano Notes)**: 1 finger = A, 2 = Am, 3 = Dm, 4 = Em, 5 = B
- **Responsive Music-App UI**: A sleek, mobile-first design featuring a live webcam view with hand tracking skeletal overlays.
- **Clean Audio Feedback**: High-quality audio note triggers play instantly on transition.
- **High Stability**: Uses a 300ms debounce dwell window to ensure stable finger count detection and prevent accidental flickering.

## Tech Stack

- **Frontend**: React (Vite)
- **Styling**: Tailwind CSS
- **Tracking Engine**: MediaPipe Hands
- **Audio Engine**: Web Audio API

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A webcam

### Installation & Run

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd MediaPipe
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser.

## License

This project is open-source and available under the MIT License.
