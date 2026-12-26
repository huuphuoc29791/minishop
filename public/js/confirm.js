// Hỏi lại trước khi gửi các form có thuộc tính data-confirm="câu hỏi".
// Thay cho onsubmit="return confirm(...)" vì CSP chặn JavaScript viết trong HTML
document.addEventListener('submit', (event) => {
    const question = event.target.dataset.confirm;
    if (question && !window.confirm(question)) event.preventDefault();
});
