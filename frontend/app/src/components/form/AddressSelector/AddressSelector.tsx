/**
 * 地址选择器组件
 * 支持国家/省/市/区的级联选择
 */
import { Icon } from '@rneui/themed';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { commonApi, type CountryOption } from '../../../api/common';
import { UnifiedModal } from '../../../components/unified/UnifiedModal';
import { colors } from '../../../theme';
import { getAreaList, getCountryList, isCommonDataCached } from '../../../utils/enumCache';
import { logger } from '../../../utils/logger';
import { showToast } from '../../../utils/toast';

export interface AddressData {
  countryOrRegion?: string; // 国家代码
  adminDivL1?: string; // 省代码
  adminDivL2?: string; // 市代码
  adminDivL3?: string; // 区代码
  street?: string; // 街道地址
  l1Label?: string; // 省名称
  l2Label?: string; // 市名称
  l3Label?: string; // 区名称
  countryLabel?: string; // 国家名称
  [key: string]: unknown;
}

export interface AddressSelectorProps {
  value?: AddressData | string; // 支持对象或JSON字符串
  onChange?: (address: AddressData) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  allowedCountries?: string[]; // 允许选择的国家列表（用于限制选择范围）
}

interface AreaOption {
  code: string;
  name: string;
  text?: string;
  parentCode?: string;
  [key: string]: unknown;
}

/**
 * 地址选择器组件
 */
export function AddressSelector({
  value,
  onChange,
  placeholder = '请选择地址',
  required = false,
  disabled = false,
  allowedCountries,
}: AddressSelectorProps) {
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [provinceModalVisible, setProvinceModalVisible] = useState(false);
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [districtModalVisible, setDistrictModalVisible] = useState(false);

  const [countryList, setCountryList] = useState<CountryOption[]>([]);
  const [provinceList, setProvinceList] = useState<AreaOption[]>([]);
  const [cityList, setCityList] = useState<AreaOption[]>([]);
  const [districtList, setDistrictList] = useState<AreaOption[]>([]);

  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<AreaOption | null>(null);
  const [selectedCity, setSelectedCity] = useState<AreaOption | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<AreaOption | null>(null);
  const [streetAddress, setStreetAddress] = useState<string>('');

  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [currentSearchType, setCurrentSearchType] = useState<'country' | 'province' | 'city' | 'district'>('country');

  // 解析地址值
  useEffect(() => {
    if (!value) {
      resetAddress();
      return;
    }

    try {
      const addressData: AddressData =
        typeof value === 'string' ? JSON.parse(value) : value;

      if (addressData && typeof addressData === 'object') {
        setStreetAddress(addressData.street || '');
        // 地址数据会在选择国家/省/市/区时自动填充
      }
    } catch (error) {
      logger.error('解析地址数据失败:', error);
      resetAddress();
    }
  }, [value]);

  // 重置地址
  const resetAddress = useCallback(() => {
    setSelectedCountry(null);
    setSelectedProvince(null);
    setSelectedCity(null);
    setSelectedDistrict(null);
    setStreetAddress('');
    setProvinceList([]);
    setCityList([]);
    setDistrictList([]);
  }, []);

  // 加载国家列表
  useEffect(() => {
    const loadCountries = async () => {
      try {
        setLoading(true);
        
        // 优先从缓存获取
        let countries: CountryOption[] = [];
        if (isCommonDataCached('country')) {
          countries = getCountryList();
        } else {
          // 缓存未命中，降级到 API 调用
          countries = await commonApi.getListCountry();
        }
        
        let filteredCountries = Array.isArray(countries) ? countries : [];

        // 如果有限制国家，进行过滤
        if (allowedCountries && allowedCountries.length > 0) {
          filteredCountries = filteredCountries.filter((country: CountryOption) =>
            allowedCountries.includes(country.countryCode || country.code || ''),
          );
        }

        setCountryList(filteredCountries);

        // 如果已有选中的国家，设置选中状态
        if (value) {
          try {
            const addressData: AddressData =
              typeof value === 'string' ? JSON.parse(value) : value;
            if (addressData.countryOrRegion) {
              const country = filteredCountries.find(
                (c: CountryOption) =>
                  (c.countryCode || c.code) === addressData.countryOrRegion,
              );
              if (country) {
                setSelectedCountry(country);
                // 加载省份
                loadProvinces(country.countryCode || country.code || '');
              }
            }
          } catch (error) {
            logger.error('解析地址数据失败:', error);
          }
        }
      } catch (error) {
        logger.error('加载国家列表失败:', error);
        showToast('加载国家列表失败');
      } finally {
        setLoading(false);
      }
    };

    loadCountries();
  }, [allowedCountries, value]);

  // 加载省份列表
  const loadProvinces = useCallback(
    async (countryCode: string) => {
      if (!countryCode) return;

      try {
        setLoading(true);
        
        // 优先从缓存获取
        let areas: unknown[] = [];
        if (isCommonDataCached('area')) {
          areas = getAreaList();
        } else {
          // 缓存未命中，降级到 API 调用
          areas = await commonApi.listArea();
        }
        
        // TODO: 根据实际API调整参数
        // const provinces = await commonApi.listArea({ countryCode });
        const provinces = (Array.isArray(areas) ? areas : []) as AreaOption[];

        setProvinceList(provinces);

        // 如果已有选中的省份，设置选中状态
        if (value) {
          try {
            const addressData: AddressData =
              typeof value === 'string' ? JSON.parse(value) : value;
            if (addressData.adminDivL1) {
              const province = provinces.find((p) => p.code === addressData.adminDivL1);
              if (province) {
                setSelectedProvince(province);
                // 加载城市
                loadCities(countryCode, province.code);
              }
            }
          } catch (error) {
            logger.error('解析地址数据失败:', error);
          }
        }
      } catch (error) {
        logger.error('加载省份列表失败:', error);
        showToast('加载省份列表失败');
      } finally {
        setLoading(false);
      }
    },
    [value],
  );

  // 加载城市列表
  const loadCities = useCallback(
    async (countryCode: string, provinceCode: string) => {
      if (!provinceCode) return;

      try {
        setLoading(true);
        
        // 优先从缓存获取
        let areas: unknown[] = [];
        if (isCommonDataCached('area')) {
          areas = getAreaList();
        } else {
          // 缓存未命中，降级到 API 调用
          areas = await commonApi.listArea();
        }
        
        // TODO: 根据实际API调整参数
        const cities = (Array.isArray(areas) ? areas : []) as AreaOption[];

        setCityList(cities);

        // 如果已有选中的城市，设置选中状态
        if (value) {
          try {
            const addressData: AddressData =
              typeof value === 'string' ? JSON.parse(value) : value;
            if (addressData.adminDivL2) {
              const city = cities.find((c) => c.code === addressData.adminDivL2);
              if (city) {
                setSelectedCity(city);
                // 加载区县
                loadDistricts(provinceCode, city.code);
              }
            }
          } catch (error) {
            logger.error('解析地址数据失败:', error);
          }
        }
      } catch (error) {
        logger.error('加载城市列表失败:', error);
        showToast('加载城市列表失败');
      } finally {
        setLoading(false);
      }
    },
    [value],
  );

  // 加载区县列表
  const loadDistricts = useCallback(
    async (provinceCode: string, cityCode: string) => {
      if (!cityCode) return;

      try {
        setLoading(true);
        
        // 优先从缓存获取
        let areas: unknown[] = [];
        if (isCommonDataCached('area')) {
          areas = getAreaList();
        } else {
          // 缓存未命中，降级到 API 调用
          areas = await commonApi.listArea();
        }
        
        // TODO: 根据实际API调整参数
        const districts = (Array.isArray(areas) ? areas : []) as AreaOption[];

        setDistrictList(districts);

        // 如果已有选中的区县，设置选中状态
        if (value) {
          try {
            const addressData: AddressData =
              typeof value === 'string' ? JSON.parse(value) : value;
            if (addressData.adminDivL3) {
              const district = districts.find((d) => d.code === addressData.adminDivL3);
              if (district) {
                setSelectedDistrict(district);
              }
            }
          } catch (error) {
            logger.error('解析地址数据失败:', error);
          }
        }
      } catch (error) {
        logger.error('加载区县列表失败:', error);
        showToast('加载区县列表失败');
      } finally {
        setLoading(false);
      }
    },
    [value],
  );

  // 更新地址数据
  const updateAddress = useCallback(
    (updates: Partial<AddressData>) => {
      if (!onChange) return;

      const currentAddress: AddressData = value
        ? typeof value === 'string'
          ? JSON.parse(value)
          : { ...value }
        : {};

      const newAddress: AddressData = {
        ...currentAddress,
        ...updates,
        street: streetAddress,
      };

      onChange(newAddress);
    },
    [value, streetAddress, onChange],
  );

  // 选择国家
  const handleSelectCountry = useCallback(
    (item: AreaOption) => {
      const country = countryList.find(
        (c) => (c.countryCode || c.code) === item.code,
      );
      if (!country) return;

      setSelectedCountry(country);
      setCountryModalVisible(false);
      setSearchText('');
      // 重置下级选择
      setSelectedProvince(null);
      setSelectedCity(null);
      setSelectedDistrict(null);
      setProvinceList([]);
      setCityList([]);
      setDistrictList([]);
      // 加载省份
      loadProvinces(country.countryCode || country.code || '');
      // 触发地址变化
      updateAddress({
        countryOrRegion: country.countryCode || country.code || '',
        countryLabel: country.text || country.name || '',
        adminDivL1: undefined,
        adminDivL2: undefined,
        adminDivL3: undefined,
        l1Label: undefined,
        l2Label: undefined,
        l3Label: undefined,
      });
    },
    [countryList, loadProvinces, updateAddress],
  );

  // 选择省份
  const handleSelectProvince = useCallback(
    (province: AreaOption) => {
      setSelectedProvince(province);
      setProvinceModalVisible(false);
      setSearchText('');
      // 重置下级选择
      setSelectedCity(null);
      setSelectedDistrict(null);
      setCityList([]);
      setDistrictList([]);
      // 加载城市
      if (selectedCountry) {
        loadCities(
          selectedCountry.countryCode || selectedCountry.code || '',
          province.code,
        );
      }
      // 触发地址变化
      updateAddress({
        adminDivL1: province.code,
        l1Label: province.name || province.text || '',
        adminDivL2: undefined,
        adminDivL3: undefined,
        l2Label: undefined,
        l3Label: undefined,
      });
    },
    [selectedCountry, loadCities, updateAddress],
  );

  // 选择城市
  const handleSelectCity = useCallback(
    (city: AreaOption) => {
      setSelectedCity(city);
      setCityModalVisible(false);
      setSearchText('');
      // 重置下级选择
      setSelectedDistrict(null);
      setDistrictList([]);
      // 加载区县
      if (selectedProvince) {
        loadDistricts(selectedProvince.code, city.code);
      }
      // 触发地址变化
      updateAddress({
        adminDivL2: city.code,
        l2Label: city.name || city.text || '',
        adminDivL3: undefined,
        l3Label: undefined,
      });
    },
    [selectedProvince, loadDistricts, updateAddress],
  );

  // 选择区县
  const handleSelectDistrict = useCallback(
    (district: AreaOption) => {
      setSelectedDistrict(district);
      setDistrictModalVisible(false);
      setSearchText('');
      // 触发地址变化
      updateAddress({
        adminDivL3: district.code,
        l3Label: district.name || district.text || '',
      });
    },
    [updateAddress],
  );

  // 格式化显示地址
  const formatDisplayAddress = useCallback(() => {
    const parts: string[] = [];
    if (selectedCountry) {
      parts.push(selectedCountry.text || selectedCountry.name || '');
    }
    if (selectedProvince) {
      parts.push(selectedProvince.name || selectedProvince.text || '');
    }
    if (selectedCity) {
      parts.push(selectedCity.name || selectedCity.text || '');
    }
    if (selectedDistrict) {
      parts.push(selectedDistrict.name || selectedDistrict.text || '');
    }
    if (streetAddress) {
      parts.push(streetAddress);
    }
    return parts.length > 0 ? parts.join(' ') : placeholder;
  }, [selectedCountry, selectedProvince, selectedCity, selectedDistrict, streetAddress, placeholder]);

  return (
    <View>
      {/* 地址选择按钮 */}
      <TouchableOpacity
        onPress={() => {
          if (disabled) return;
          setCountryModalVisible(true);
        }}
        disabled={disabled}
        className={`flex-row items-center justify-between bg-white rounded-xl px-4 py-3 border ${
          disabled ? 'bg-backgroundLight' : 'border-gray-200'
        }`}
        activeOpacity={disabled ? 1 : 0.7}
      >
        <Text
          className={`flex-1 text-base ${
            formatDisplayAddress() === placeholder
              ? 'text-textLight'
              : 'text-text'
          }`}
          numberOfLines={1}
        >
          {formatDisplayAddress()}
        </Text>
        {/* {required && (
          <Text className="text-error mr-2">*</Text>
        )} */}
        {!disabled && (
          <Icon
            name="right"
            type="antdesign"
            size={wp(4)}
            color={colors.textLight}
          />
        )}
      </TouchableOpacity>

      {/* 国家选择Modal */}
      <UnifiedModal
        visible={countryModalVisible}
        onClose={() => {
          setCountryModalVisible(false);
          setSearchText('');
        }}
        position="bottom"
        animationType="slide"
        showCloseButton={true}
      >
        <AddressListModal
          title="选择国家"
          data={countryList.map((c) => ({
            code: c.countryCode || c.code || '',
            name: c.text || c.name || '',
            text: c.text || c.name || '',
          }))}
          selectedCode={selectedCountry?.countryCode || selectedCountry?.code || ''}
          onSelect={handleSelectCountry}
          searchText={searchText}
          onSearchChange={setSearchText}
          loading={loading}
        />
      </UnifiedModal>

      {/* 省份选择Modal */}
      <UnifiedModal
        visible={provinceModalVisible}
        onClose={() => {
          setProvinceModalVisible(false);
          setSearchText('');
        }}
        position="bottom"
        animationType="slide"
        showCloseButton={true}
      >
        <AddressListModal
          title="选择省份"
          data={provinceList}
          selectedCode={selectedProvince?.code || ''}
          onSelect={handleSelectProvince}
          searchText={searchText}
          onSearchChange={setSearchText}
          loading={loading}
        />
      </UnifiedModal>

      {/* 城市选择Modal */}
      <UnifiedModal
        visible={cityModalVisible}
        onClose={() => {
          setCityModalVisible(false);
          setSearchText('');
        }}
        position="bottom"
        animationType="slide"
        showCloseButton={true}
      >
        <AddressListModal
          title="选择城市"
          data={cityList}
          selectedCode={selectedCity?.code || ''}
          onSelect={handleSelectCity}
          searchText={searchText}
          onSearchChange={setSearchText}
          loading={loading}
        />
      </UnifiedModal>

      {/* 区县选择Modal */}
      <UnifiedModal
        visible={districtModalVisible}
        onClose={() => {
          setDistrictModalVisible(false);
          setSearchText('');
        }}
        position="bottom"
        animationType="slide"
        showCloseButton={true}
      >
        <AddressListModal
          title="选择区县"
          data={districtList}
          selectedCode={selectedDistrict?.code || ''}
          onSelect={handleSelectDistrict}
          searchText={searchText}
          onSearchChange={setSearchText}
          loading={loading}
        />
      </UnifiedModal>
    </View>
  );
}

/**
 * 地址列表Modal组件
 */
interface AddressListModalProps {
  title: string;
  data: AreaOption[];
  selectedCode: string;
  onSelect: (item: AreaOption) => void;
  searchText: string;
  onSearchChange: (text: string) => void;
  loading?: boolean;
}

function AddressListModal({
  title,
  data,
  selectedCode,
  onSelect,
  searchText,
  onSearchChange,
  loading = false,
}: AddressListModalProps) {
  // 过滤选项
  const filteredData = useMemo(() => {
    if (!searchText.trim()) return data;
    const lowerSearch = searchText.toLowerCase();
    return data.filter(
      (item) =>
        (item.name || '').toLowerCase().includes(lowerSearch) ||
        (item.text || '').toLowerCase().includes(lowerSearch),
    );
  }, [data, searchText]);

  const renderItem = useCallback(
    ({ item }: { item: AreaOption }) => {
      const isSelected = item.code === selectedCode;
      return (
        <TouchableOpacity
          onPress={() => onSelect(item)}
          className={`flex-row items-center justify-between py-3 px-4 border-b border-gray-100 ${
            isSelected ? 'bg-primary/10' : 'bg-white'
          }`}
          activeOpacity={0.7}
        >
          <Text
            className={`flex-1 text-base ${
              isSelected ? 'text-primary font-medium' : 'text-text'
            }`}
          >
            {item.name || item.text || item.code}
          </Text>
          {isSelected && (
            <Icon
              name="check"
              type="material-community"
              size={wp(5)}
              color={colors.primary}
            />
          )}
        </TouchableOpacity>
      );
    },
    [selectedCode, onSelect],
  );

  return (
    <View style={{ maxHeight: wp(80) }}>
      {/* 标题 */}
      <View className="px-4 py-3 border-b border-gray-100">
        <Text className="text-lg font-semibold text-text text-center">{title}</Text>
      </View>

      {/* 搜索框 */}
      <View className="px-4 py-2 border-b border-gray-100">
        <View className="flex-row items-center bg-backgroundLight rounded-lg px-3 py-2">
          <Icon
            name="magnify"
            type="material-community"
            size={wp(5)}
            color={colors.textLight}
          />
          <TextInput
            className="flex-1 ml-2 text-base text-text"
            placeholder="搜索..."
            value={searchText}
            onChangeText={onSearchChange}
            placeholderTextColor={colors.textLight}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => onSearchChange('')}>
              <Icon
                name="close-circle"
                type="material-community"
                size={wp(5)}
                color={colors.textLight}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 列表 */}
      {loading ? (
        <View className="py-8 items-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-textLight mt-2">加载中...</Text>
        </View>
      ) : filteredData.length === 0 ? (
        <View className="py-8 items-center">
          <Text className="text-textLight">暂无数据</Text>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          renderItem={renderItem}
          keyExtractor={(item) => item.code || `item-${Math.random()}`}
          style={{ maxHeight: wp(60) }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

