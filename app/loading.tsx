export default function Loading() {
  return (
    <main className="task-app" aria-busy="true" aria-label="할 일 보드 불러오는 중">
      <header className="task-topbar">
        <div className="task-brand">
          <span className="task-brand-mark" aria-hidden="true" />
          <span>할 일 보드</span>
        </div>
      </header>
      <div className="task-main task-loading">
        <div className="task-loading-heading">
          <span />
          <span />
        </div>
        <div className="task-columns">
          {[0, 1, 2].map((column) => (
            <div className="task-loading-column" key={column}>
              <span />
              <span />
              <span />
            </div>
          ))}
        </div>
        <p className="sr-only" role="status">보드를 불러오고 있어요.</p>
      </div>
    </main>
  );
}
