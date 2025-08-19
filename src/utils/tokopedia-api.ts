import type { SearchResponse } from '../types/search.js';
import { GetFilterSortQueryResponse } from '../types/filter.js';
import { GetOrderHistoryResponse } from '../types/orderHistory.js';

const TOKOPEDIA_API_BASE = 'https://gql.tokopedia.com/graphql';
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:142.0) Gecko/20100101 Firefox/142.0';

const TOKO_SESSION = process.env.TOKO_SESSION || '';

export async function makeTokopediaRequest<T>(
  url: string,
  operationName:
    | 'SearchProductV5Query'
    | 'FilterSortProductQuery'
    | 'GetOrderHistory',
  query: string,
  variables?: Record<string, any>
): Promise<T | null> {
  const headers: Record<string, string> = {
    'User-Agent': USER_AGENT,
    Accept: '*/*',
    'Content-Type': 'application/json',
    Origin: 'https://www.tokopedia.com',
  };

  if (TOKO_SESSION) {
    headers['Cookie'] = TOKO_SESSION;
  }

  const body = {
    operationName,
    query,
    variables,
  };

  try {
    const response = await fetch(url, {
      headers,
      method: 'POST',
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    console.error('Error making Tokopedia request:', error);
    return null;
  }
}

export async function searchProducts({
  query,
  orderBy,
  condition,
  rating,
  priceMin,
  priceMax,
  location,
}: {
  query: string;
  orderBy?: number;
  condition?: number;
  rating?: string;
  priceMin?: number;
  priceMax?: number;
  location?: string;
}): Promise<SearchResponse | null> {
  const searchUrl = `${TOKOPEDIA_API_BASE}/SearchProductV5Query`;

  // NOTE: I know we can simplify this query by only selecting the data we need, but for now we will keep it as is
  const searchQuery =
    'query SearchProductV5Query($params: String!) {\n  searchProductV5(params: $params) {\n    header {\n      totalData\n      responseCode\n      keywordProcess\n      keywordIntention\n      componentID\n      isQuerySafe\n      additionalParams\n      backendFilters\n      meta {\n        dynamicFields\n        __typename\n      }\n      __typename\n    }\n    data {\n      totalDataText\n      banner {\n        position\n        text\n        applink\n        url\n        imageURL\n        componentID\n        trackingOption\n        __typename\n      }\n      redirection {\n        url\n        __typename\n      }\n      related {\n        relatedKeyword\n        position\n        trackingOption\n        otherRelated {\n          keyword\n          url\n          applink\n          componentID\n          products {\n            oldID: id\n            id: id_str_auto_\n            name\n            url\n            applink\n            mediaURL {\n              image\n              __typename\n            }\n            shop {\n              oldID: id\n              id: id_str_auto_\n              name\n              city\n              tier\n              __typename\n            }\n            badge {\n              oldID: id\n              id: id_str_auto_\n              title\n              url\n              __typename\n            }\n            price {\n              text\n              number\n              __typename\n            }\n            freeShipping {\n              url\n              __typename\n            }\n            labelGroups {\n              position\n              title\n              type\n              url\n              styles {\n                key\n                value\n                __typename\n              }\n              __typename\n            }\n            rating\n            wishlist\n            ads {\n              id\n              productClickURL\n              productViewURL\n              productWishlistURL\n              tag\n              __typename\n            }\n            meta {\n              oldWarehouseID: warehouseID\n              warehouseID: warehouseID_str_auto_\n              componentID\n              __typename\n            }\n            __typename\n          }\n          __typename\n        }\n        __typename\n      }\n      suggestion {\n        currentKeyword\n        suggestion\n        query\n        text\n        componentID\n        trackingOption\n        __typename\n      }\n      ticker {\n        oldID: id\n        id: id_str_auto_\n        text\n        query\n        applink\n        componentID\n        trackingOption\n        __typename\n      }\n      violation {\n        headerText\n        descriptionText\n        imageURL\n        ctaURL\n        ctaApplink\n        buttonText\n        buttonType\n        __typename\n      }\n      products {\n        oldID: id\n        id: id_str_auto_\n        ttsProductID\n        name\n        url\n        applink\n        mediaURL {\n          image\n          image300\n          videoCustom\n          __typename\n        }\n        shop {\n          oldID: id\n          id: id_str_auto_\n          ttsSellerID\n          name\n          url\n          city\n          tier\n          __typename\n        }\n        stock {\n          ttsSKUID\n          __typename\n        }\n        badge {\n          oldID: id\n          id: id_str_auto_\n          title\n          url\n          __typename\n        }\n        price {\n          text\n          number\n          range\n          original\n          discountPercentage\n          __typename\n        }\n        freeShipping {\n          url\n          __typename\n        }\n        labelGroups {\n          position\n          title\n          type\n          url\n          styles {\n            key\n            value\n            __typename\n          }\n          __typename\n        }\n        labelGroupsVariant {\n          title\n          type\n          typeVariant\n          hexColor\n          __typename\n        }\n        category {\n          oldID: id\n          id: id_str_auto_\n          name\n          breadcrumb\n          gaKey\n          __typename\n        }\n        rating\n        wishlist\n        ads {\n          id\n          productClickURL\n          productViewURL\n          productWishlistURL\n          tag\n          __typename\n        }\n        meta {\n          oldParentID: parentID\n          parentID: parentID_str_auto_\n          oldWarehouseID: warehouseID\n          warehouseID: warehouseID_str_auto_\n          isImageBlurred\n          isPortrait\n          __typename\n        }\n        __typename\n      }\n      __typename\n    }\n    __typename\n  }\n}\n';

  const searchParams = `condition=${
    condition ?? ''
  }&device=desktop&enter_method=normal_search&l_name=sre&navsource=&fcity=${
    location ?? ''
  }&ob=${orderBy ?? ''}&page=1&q=${query ?? ''}&rt=${rating ?? ''}&pmin=${
    priceMin ?? ''
  }&pmax=${
    priceMax ?? ''
  }&related=true&rows=60&safe_search=false&sc=&scheme=https&shipping=&show_adult=false&source=search&srp_component_id=02.01.00.00&srp_page_id=&srp_page_title=&st=product&start=0&topads_bucket=true&unique_id=3700f13fd81f0ad3c56a611cdcc51711&user_addressId=&user_cityId=&user_districtId=&user_id=&user_lat=&user_long=&user_postCode=&user_warehouseId=&variants=&warehouses=`;

  return makeTokopediaRequest<SearchResponse>(
    searchUrl,
    'SearchProductV5Query',
    searchQuery,
    {
      params: searchParams,
    }
  );
}

export async function getFilterSort(
  query: string
): Promise<GetFilterSortQueryResponse | null> {
  const reqUrl = `${TOKOPEDIA_API_BASE}/FilterSortProductQuery`;

  const reqQuery =
    'query FilterSortProductQuery($params: String!) {  filter_sort_product(params: $params) {    data {      filter {        title        template_name        search {          searchable          placeholder          __typename        }        options {          name          Description          key          icon          value          inputType          totalData          valMax          valMin          hexColor          child {            key            value            name            icon            inputType            totalData            child {              key              value              name              icon              inputType              totalData              child {                key                value                name                icon                inputType                totalData                __typename              }              __typename            }            isPopular            __typename          }          isPopular          isNew          __typename        }        __typename      }      sort {        name        key        value        inputType        applyFilter        __typename      }      __typename    }    __typename  }}';

  const reqParams = `navsource=&q=${query}&source=search_product&st=product&user_addressId=&user_cityId=&user_districtId=&user_lat=&user_long=&user_postCode=&user_warehouseId=&warehouses=`;

  return makeTokopediaRequest<GetFilterSortQueryResponse>(
    reqUrl,
    'FilterSortProductQuery',
    reqQuery,
    {
      params: reqParams,
    }
  );
}

export async function getOrderHistory(
  page: number,
  limit: number
): Promise<GetOrderHistoryResponse | null> {
  const reqUrl = `${TOKOPEDIA_API_BASE}/OrderHistoryQuery`;

  const reqQuery =
    'query GetOrderHistory($VerticalCategory: String!, $Status: String!, $SearchableText: String!, $CreateTimeStart: String!, $CreateTimeEnd: String!, $Page: Int!, $Limit: Int!) {\n  uohOrders(input: {UUID: "", VerticalID: "", VerticalCategory: $VerticalCategory, Status: $Status, SearchableText: $SearchableText, CreateTime: "", CreateTimeStart: $CreateTimeStart, CreateTimeEnd: $CreateTimeEnd, Page: $Page, Limit: $Limit, SortBy: "", IsSortAsc: false}) {\n    orders {\n      orderUUID\n      verticalID\n      verticalCategory\n      userID\n      status\n      verticalStatus\n      searchableText\n      metadata {\n        upstream\n        verticalLogo\n        verticalLabel\n        paymentDate\n        paymentDateStr\n        queryParams\n        listProducts\n        detailURL {\n          webURL\n          webTypeLink\n          __typename\n        }\n        status {\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        products {\n          title\n          imageURL\n          inline1 {\n            label\n            textColor\n            bgColor\n            __typename\n          }\n          inline2 {\n            label\n            textColor\n            bgColor\n            __typename\n          }\n          __typename\n        }\n        otherInfo {\n          actionType\n          appURL\n          webURL\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        totalPrice {\n          value\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        tickers {\n          action {\n            actionType\n            appURL\n            webURL\n            label\n            textColor\n            bgColor\n            __typename\n          }\n          title\n          text\n          type\n          isFull\n          __typename\n        }\n        buttons {\n          Label\n          variantColor\n          type\n          actionType\n          appURL\n          webURL\n          __typename\n        }\n        dotMenus {\n          actionType\n          appURL\n          webURL\n          label\n          textColor\n          bgColor\n          __typename\n        }\n        __typename\n      }\n      createTime\n      createBy\n      updateTime\n      updateBy\n      __typename\n    }\n    totalOrders\n    filtersV2 {\n      label\n      value\n      isPrimary\n      __typename\n    }\n    categories {\n      value\n      label\n      description\n      category_group\n      __typename\n    }\n    dateLimit\n    tickers {\n      action {\n        actionType\n        appURL\n        webURL\n        label\n        textColor\n        bgColor\n        __typename\n      }\n      title\n      text\n      type\n      isFull\n      __typename\n    }\n    __typename\n  }\n}\n';

  const reqVariables = {
    CreateTimeEnd: '',
    CreateTimeStart: '',
    Limit: limit,
    Page: page,
    SearchableText: '',
    Status: '',
    VerticalCategory: '',
  };

  return makeTokopediaRequest<GetOrderHistoryResponse>(
    reqUrl,
    'GetOrderHistory',
    reqQuery,
    reqVariables
  );
}
