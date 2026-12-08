(() => {
  // Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.classList.toggle('hidden');
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Copy Python Snippet
  const copyBtn = document.getElementById('copy-code-btn');
  const snippetEl = document.getElementById('python-snippet');
  if (copyBtn && snippetEl) {
    const iconSpan = copyBtn.querySelector('.material-symbols-outlined');
    copyBtn.addEventListener('click', async () => {
      const codeText = snippetEl.innerText;
      try {
        await navigator.clipboard.writeText(codeText);
        if (iconSpan) {
          iconSpan.textContent = 'check';
          iconSpan.classList.add('text-emerald-accent');
          setTimeout(() => {
            iconSpan.textContent = 'content_copy';
            iconSpan.classList.remove('text-emerald-accent');
          }, 1800);
        }
      } catch {
        // Fallback if clipboard API is unavailable
        const range = document.createRange();
        range.selectNodeContents(snippetEl);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    });
  }

  // Interactive 8x8 Chessboard Preview
  const boardEl = document.getElementById('chess-board');
  const resetBtn = document.getElementById('reset-board-btn');
  const statusEl = document.getElementById('board-status');

  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const PIECE_INFO = {
    r: { symbol: '♜', name: 'Black Rook', color: 'black' },
    n: { symbol: '♞', name: 'Black Knight', color: 'black' },
    b: { symbol: '♝', name: 'Black Bishop', color: 'black' },
    q: { symbol: '♛', name: 'Black Queen', color: 'black' },
    k: { symbol: '♚', name: 'Black King', color: 'black' },
    p: { symbol: '♟', name: 'Black Pawn', color: 'black' },
    R: { symbol: '♖', name: 'White Rook', color: 'white' },
    N: { symbol: '♘', name: 'White Knight', color: 'white' },
    B: { symbol: '♗', name: 'White Bishop', color: 'white' },
    Q: { symbol: '♕', name: 'White Queen', color: 'white' },
    K: { symbol: '♔', name: 'White King', color: 'white' },
    P: { symbol: '♙', name: 'White Pawn', color: 'white' },
  };

  const INITIAL_LAYOUT = [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
  ];

  let boardState = INITIAL_LAYOUT.map((row) => [...row]);
  let selected = null;

  function toCoord(row, col) {
    return `${FILES[col]}${8 - row}`;
  }

  function renderBoard() {
    if (!boardEl) return;
    boardEl.innerHTML = '';

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const isLight = (row + col) % 2 === 0;
        const pieceKey = boardState[row][col];
        const isSelected = selected && selected.row === row && selected.col === col;

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute(
          'aria-label',
          pieceKey
            ? `${PIECE_INFO[pieceKey].name} at ${toCoord(row, col)}`
            : `Empty square ${toCoord(row, col)}`
        );

        let bgClass = isLight ? 'bg-dark-surface-container-high' : 'bg-dark-surface-container-low';
        if (isSelected) {
          bgClass = 'bg-dark-primary-container';
        }

        const textClass = pieceKey
          ? PIECE_INFO[pieceKey].color === 'white'
            ? 'text-dark-on-surface'
            : 'text-emerald-accent'
          : '';

        cell.className = `flex items-center justify-center aspect-square text-lg sm:text-xl select-none transition-colors duration-state-change ease-state-change hover:bg-dark-surface-bright focus-visible:outline focus-visible:outline-2 focus-visible:outline-dark-primary ${bgClass} ${textClass}`;
        cell.textContent = pieceKey ? PIECE_INFO[pieceKey].symbol : '';

        cell.addEventListener('click', () => handleSquareClick(row, col));
        boardEl.appendChild(cell);
      }
    }
  }

  function handleSquareClick(row, col) {
    const pieceKey = boardState[row][col];
    const coord = toCoord(row, col);

    if (selected) {
      if (selected.row === row && selected.col === col) {
        selected = null;
        if (statusEl) {
          statusEl.textContent = 'Click any piece to inspect its coordinate';
        }
        renderBoard();
        return;
      }

      const movingPiece = boardState[selected.row][selected.col];
      const fromCoord = toCoord(selected.row, selected.col);
      boardState[row][col] = movingPiece;
      boardState[selected.row][selected.col] = null;
      selected = null;

      if (statusEl && movingPiece) {
        statusEl.textContent = `Moved ${PIECE_INFO[movingPiece].name}: ${fromCoord} → ${coord}`;
      }
      renderBoard();
      return;
    }

    if (pieceKey) {
      selected = { row, col };
      if (statusEl) {
        statusEl.textContent = `Selected: ${PIECE_INFO[pieceKey].name} at ${coord}`;
      }
      renderBoard();
    } else if (statusEl) {
      statusEl.textContent = `Square ${coord} is empty`;
    }
  }

  if (boardEl) {
    renderBoard();
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      boardState = INITIAL_LAYOUT.map((row) => [...row]);
      selected = null;
      if (statusEl) {
        statusEl.textContent = 'Board reset — Click any piece to inspect its coordinate';
      }
      renderBoard();
    });
  }
})();
