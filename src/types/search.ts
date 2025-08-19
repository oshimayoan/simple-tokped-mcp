export type SearchResponse = {
  data: {
    searchProductV5: {
      __typename: 'SearchProductV5Response';
      header: {
        __typename: 'SearchProductV5Header';
        totalData: number;
        responseCode: number;
        keywordProcess: string;
        keywordIntention: number;
        componentID: string;
        isQuerySafe: boolean;
        additionalParams: string;
        backendFilters: string;
        meta: {
          __typename: 'SearchProductV5Meta';
          dynamicFields: string;
        };
      };
      data: {
        __typename: 'SearchProductV5Data';
        totalDataText: string;
        banner: {
          __typename: 'SearchProductV5Banner';
          position: number;
          text: string;
          applink: string;
          url: string;
          imageURL: string;
          componentID: string;
          trackingOption: number;
        };
        redirection: {
          __typename: 'SearchProductV5Redirection';
          url: string;
        };
        related: {
          __typename: 'SearchProductV5Related';
          relatedKeyword: string;
          position: number;
          trackingOption: number;
          otherRelated: [];
        };
        suggestion: {
          __typename: 'SearchProductV5Suggestion';
          currentKeyword: string;
          suggestion: string;
          query: string;
          text: string;
          componentID: string;
          trackingOption: number;
        };
        ticker: {
          __typename: 'SearchProductV5Ticker';
          oldID: number;
          id: string;
          text: string;
          query: string;
          applink: string;
          componentID: string;
          trackingOption: number;
        };
        violation: {
          __typename: 'SearchProductV5Violation';
          headerText: string;
          descriptionText: string;
          imageURL: string;
          ctaURL: string;
          ctaApplink: string;
          buttonText: string;
          buttonType: string;
        };
        products: {
          __typename: 'searchProductV5Product';
          oldID: number;
          id: string;
          ttsProductID: string;
          name: string;
          url: string;
          applink: string;
          mediaURL: {
            __typename: 'SearchProductV5MediaURL';
            image: string;
            image300: string;
            videoCustom: string;
          };
          shop: {
            __typename: 'SearchProductV5Shop';
            oldID: number;
            id: string;
            ttsSellerID: string;
            name: string;
            url: string;
            city: string;
            tier: number;
          };
          stock: {
            __typename: 'SearchProductV5Stock';
            ttsSKUID: string;
          };
          badge: {
            __typename: 'SearchProductV5Badge';
            oldID: number;
            id: string;
            title: string;
            url: string;
          };
          price: {
            __typename: 'SearchProductV5Price';
            text: string;
            number: number;
            range: string;
            original: string;
            discountPercentage: number;
          };
          freeShipping: {
            __typename: 'SearchProductV5FreeShipping';
            url: string;
          };
          labelGroups: {
            __typename: 'SearchProductV5LabelGroups';
            position: string;
            title: string;
            type: string;
            url: string;
            styles: [];
          }[];
          labelGroupsVariant: [];
          category: {
            __typename: 'SearchProductV5Category';
            oldID: number;
            id: string;
            name: string;
            breadcrumb: string;
            gaKey: string;
          };
          rating: string;
          wishlist: boolean;
          ads: {
            __typename: 'SearchProductV5Ads';
            id: string;
            productClickURL: string;
            productViewURL: string;
            productWishlistURL: string;
            tag: number;
          };
          meta: {
            __typename: 'SearchProductV5ProductMeta';
            oldParentID: number;
            parentID: string;
            oldWarehouseID: number;
            warehouseID: string;
            isImageBlurred: boolean;
            isPortrait: boolean;
          };
        }[];
      };
    };
  };
};
