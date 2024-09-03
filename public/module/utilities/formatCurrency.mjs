
// module ini berfungsi sebagai format suatu nilai agar lebih mudah dibaca

export class Formatter {
    constructor(elementClass) {
        this.priceList = document.getElementsByClassName(elementClass);

        const formatCurrency = (number) => {
            const formattedNumber = number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
            return formattedNumber;
        };

        Array.from(this.priceList).forEach((item) => {
            let rawIntegerValue = item.textContent.trim();
            let integerValue = parseInt(rawIntegerValue);
            let formattedValue = formatCurrency(integerValue);
            item.textContent = formattedValue;
        });
    }
}

const formatPrice = new Formatter('price-item');
