const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Giả lập 2 truy vấn database, mỗi truy vấn mất 1 giây
const getProducts = async () => {
    await delay(1000);
    return ['Laptop', 'iPhone'];
};
const getCategories = async () => {
    await delay(1000);
    return ['Laptop', 'Điện thoại'];
};

const main = async () => {
    console.time('Tuần tự');
    await getProducts();
    await getCategories();
    console.timeEnd('Tuần tự');        // khoảng 2 giây

    console.time('Song song');
    const [products, categories] = await Promise.all([getProducts(), getCategories()]);
    console.timeEnd('Song song');      // khoảng 1 giây
    console.log(products, categories);
};

main();
