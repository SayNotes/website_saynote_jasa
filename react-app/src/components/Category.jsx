export default function Category() {
    return (
        <section
            id="category"
            className="w-full justify-center items-center flex mt-3"
        >
            <div className="w-11/12">
                <h1 className="title-product font-poppins-semi">Kategori</h1>
                <div className="list-category relative gap-2 overflow-hidden flex items-center w-full mt-2 font-poppins-regular">
                    <button type="button" className="option-category btn-off">
                        Rawat Akun
                    </button>
                    <button type="button" className="option-category btn-off">
                        Event
                    </button>
                    <button type="button" className="option-category btn-off">
                        Fishing
                    </button>
                    <button type="button" className="option-category btn-off">
                        Material Ascend
                    </button>
                    <button type="button" className="option-category btn-off">
                        Material Monster
                    </button>
                    <button type="button" className="option-category btn-off">
                        Quest
                    </button>
                    <button type="button" className="option-category btn-off">
                        Spam Resin
                    </button>
                </div>
            </div>
        </section>
    );
}
