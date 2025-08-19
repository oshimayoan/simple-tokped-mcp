export type DAChildCategory = {
  key: string;
  value: string;
  name: string;
  icon: string;
  inputType: string;
  totalData: string;
  child: DAChildCategory[];
  isPopular?: boolean;
  __typename: 'DAChildCategory';
};

export type DAFilterOptions = {
  name: string;
  Description: string;
  key: string;
  icon: string;
  value: string;
  inputType: string;
  totalData: string;
  valMax: string;
  valMin: string;
  hexColor: string;
  child: DAChildCategory[];
  isPopular: boolean;
  isNew: boolean;
  __typename: 'DAFilterOptions';
};

export type DAFilterType = {
  title: string;
  template_name: string;
  search: {
    searchable: number;
    placeholder: string;
    __typename: 'DAFilterSearch';
  };
  options: DAFilterOptions[];
  __typename: 'DAFilterType';
};

export type DASortType = {
  name: string;
  key: string;
  value: string;
  inputType: string;
  applyFilter: string;
  __typename: 'DASortType';
};

export type GetFilterSortQueryResponse = {
  data: {
    filter_sort_product: {
      data: {
        filter: DAFilterType[];
        sort: DASortType[];
        __typename: 'DynamicAttributeDataType';
      };
      __typename: 'DynamicAttributeType';
    };
  };
};
