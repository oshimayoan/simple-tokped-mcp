import { ErrorResponse } from './general.js';

export type OrderAction = {
  actionType: string;
  appURL: string;
  webURL: string;
  label: string;
  textColor: string;
  bgColor: string;
  __typename: 'OrderAction';
};

export type OrderStatus = {
  label: string;
  textColor: string;
  bgColor: string;
  __typename: 'OrderStatus';
};

export type OrderInline = {
  label: string;
  textColor: string;
  bgColor: string;
  __typename: 'OrderInline';
};

export type OrderProduct = {
  title: string;
  imageURL: string;
  inline1: OrderInline;
  inline2: OrderInline;
  __typename: 'OrderProduct';
};

export type OrderDetailURL = {
  webURL: string;
  webTypeLink: string;
  __typename: 'OrderDetailURL';
};

export type OrderTotalPrice = {
  value: string;
  label: string;
  textColor: string;
  bgColor: string;
  __typename: 'OrderTotalPrice';
};

export type OrderTicker = {
  action: OrderAction;
  title: string;
  text: string;
  type: string;
  isFull: boolean;
  __typename: 'OrderTicker';
};

export type OrderButton = {
  Label: string;
  variantColor: string;
  type: string;
  actionType: string;
  appURL: string;
  webURL: string;
  __typename: 'OrderButton';
};

export type OrderMetadata = {
  upstream: string;
  verticalLogo: string;
  verticalLabel: string;
  paymentDate: string;
  paymentDateStr: string;
  queryParams: string;
  listProducts: string;
  detailURL: OrderDetailURL;
  status: OrderStatus;
  products: OrderProduct[];
  otherInfo: OrderAction;
  totalPrice: OrderTotalPrice;
  tickers: OrderTicker[];
  buttons: OrderButton[];
  dotMenus: OrderAction[];
  __typename: 'OrderMetadata';
};

export type Order = {
  orderUUID: string;
  verticalID: string;
  verticalCategory: string;
  userID: string;
  status: string;
  verticalStatus: string;
  searchableText: string;
  metadata: OrderMetadata;
  createTime: string;
  createBy: string;
  updateTime: string;
  updateBy: string;
  __typename: 'Order';
};

export type OrderFilter = {
  label: string;
  value: string;
  isPrimary: boolean;
  __typename: 'OrderFilter';
};

export type OrderCategory = {
  value: string;
  label: string;
  description: string;
  category_group: string;
  __typename: 'OrderCategory';
};

export type GetOrderHistoryResponse = {
  errors?: ErrorResponse[];
  data: {
    uohOrders: {
      orders: Order[];
      totalOrders: number;
      filtersV2: OrderFilter[];
      categories: OrderCategory[];
      dateLimit: string;
      tickers: OrderTicker[];
      __typename: 'UOHOrders';
    };
  };
};
