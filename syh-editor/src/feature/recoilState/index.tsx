import { atom, selector } from "recoil";
import { IProduct } from "../../types/models/IProducts";
import { IAPICreateShop,  ICreateShopState } from "../../types/models/ICreateShop";
import { IBook } from "../../types/models/IBook";
import { BookMakingOcrResult, BookStartMakingOcrRes } from "../../types/models/BookStartMakingOcrRes";
import { IMasterBookRes } from "../../types/models/IMasterBook";

const selectedTableRow = atom<{ index: number, data: IProduct } | undefined>({
  key: "SelectedTableRow",
  default: undefined
});

const selectedDynamicTableRow = atom<{ index: number, data: any } | undefined>({
  key: "SelectedDynamicTableRow",
  default: undefined
});

export interface IAddShoppingCart {
  id: number,
  count: number,
  item: IProduct
}

const shoppingCartState = atom<IAddShoppingCart[]>({
  key: "ShoppingCart",
  default: []
});

const getShoppingCartCountState = selector({
  key: 'cartCount',
  get: ({ get }) => {
    const carts = get(shoppingCartState);
    let count = 0;
    carts.map((row) => {
      count += row.count;
    })
    return count
  },
});

const productDetailsState = atom<IProduct>({
  key: "ProductCart",
  default: undefined
});

const shopAndProductState = atom<ICreateShopState>({
  key: "ShopAndProduct",
  default: {
    category: undefined,
    product: { name: "", images: [], price: 0, quantity: 0, ship: undefined },
    shop: { name: "", image: "", email: "", address: "", description: "", password: "", phone: "",subdomain:"" }
  }
});

const shopState = atom<IAPICreateShop>({
  key: "shop",
  default: undefined
});

const booksState = atom<IBook[]>({
  key: "books",
  default: []
});

const startBookOcrMakingState = atom<BookStartMakingOcrRes>({
  key: "bookStartingOcr",
  default: undefined
});

const bookOcrResultState = atom<BookMakingOcrResult|undefined>({
  key: "bookOcrResult",
  default: undefined
});

const bookMasterResult = atom<{result:string,loading:boolean,data:IMasterBookRes|undefined}>({
  key: "masterResult",
  default:  {result:"",loading:false,data:undefined}
});

export { bookMasterResult,startBookOcrMakingState,bookOcrResultState,booksState,selectedTableRow, shopAndProductState, shoppingCartState, productDetailsState, getShoppingCartCountState, selectedDynamicTableRow,shopState }


