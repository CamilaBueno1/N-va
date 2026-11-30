import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ArrowRight, Check, DollarSign, Image as ImageIcon, Tag } from 'lucide-react-native';
import Animated, { FadeInDown, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { container } from '../../../../di/container';
import { useSessionStore } from '../../../auth/presentation/store/sessionStore';
import {
  glassTokens,
  motionTokens,
  spacingTokens,
  typographyTokens,
  useNuvaTheme,
} from '../../../../core/theme';
import {
  AppBackground,
  AppTextField,
  CategoryChip,
  GlassCard,
  GlassIconButton,
  PrimaryButton,
} from '../../../../core/widgets';
import { ProductPhoto } from '../components/ProductPhoto';
import { getCategoryMeta, PRODUCT_CATEGORIES, type ProductCategoryKey } from '../constants/categories';

export default function ProductEditor() {
  const { palette } = useNuvaTheme();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const user = useSessionStore((state) => state.user);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ProductCategoryKey>('technology');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [published, setPublished] = useState(false);
  const [loadedProductId, setLoadedProductId] = useState<string>();

  useEffect(() => {
    if (!edit || !user) return;
    let active = true;
    container.products.getById
      .execute(edit)
      .then((item) => {
        if (!active) return;
        if (!item || item.sellerId !== user.id) {
          setError('El producto no está disponible para edición.');
          return;
        }
        setName(item.name);
        setDescription(item.description);
        setCategory(item.category);
        setPrice(String(item.price));
        setImageUrl(item.imageUrl);
        setLoadedProductId(item.id);
      })
      .catch((cause) => {
        if (active) setError(cause instanceof Error ? cause.message : 'No fue posible cargar el producto.');
      });
    return () => {
      active = false;
    };
  }, [edit, user]);

  const submit = async () => {
    if (loading || (edit && loadedProductId !== edit)) return;
    setError('');
    const amount = Number(price.trim().replace(',', '.'));
    if (
      !user ||
      name.trim().length < 2 ||
      description.trim().length < 10 ||
      !price.trim() ||
      !Number.isFinite(amount) ||
      amount < 0
    ) {
      setError('Completa nombre, descripción (mín. 10 caracteres) y precio válidos.');
      return;
    }
    setLoading(true);
    try {
      const values = {
        name: name.trim(),
        description: description.trim(),
        category,
        price: amount,
        imageUrl: imageUrl.trim(),
      };
      if (edit) {
        await container.products.update.execute(edit, values);
      } else {
        await container.products.create.execute({ ...values, sellerId: user.id, sellerName: user.name });
      }
      setPublished(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No fue posible publicar el producto.');
    } finally {
      setLoading(false);
    }
  };

  const parsedPrice = Number(price.trim().replace(',', '.'));
  const previewPrice = Number.isFinite(parsedPrice) && price.trim() ? `$${parsedPrice.toFixed(2)}` : '$0.00';
  const categoryMeta = getCategoryMeta(category);

  return (
    <AppBackground boutique>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <GlassIconButton
            blur
            accessibilityLabel="Volver"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/seller/products'))}
            icon={<ArrowLeft size={20} strokeWidth={glassTokens.iconStroke} color={palette.ink} />}
          />
          <Text accessibilityRole="header" style={[styles.title, { color: palette.ink }]}>
            {edit ? 'Editar producto.' : 'Nuevo producto.'}
          </Text>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {published ? (
              <Animated.View
                entering={ZoomIn.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
              >
                <GlassCard blur tint="seller" variant="container" contentStyle={styles.publishedCard}>
                  <View
                    style={[
                      styles.publishedOrb,
                      { backgroundColor: palette.glassFillStrong, borderColor: palette.outerRim },
                    ]}
                  >
                    <Check size={32} strokeWidth={1.8} color={palette.roleSellerText} />
                  </View>
                  <Text style={[styles.publishedTitle, { color: palette.ink }]}>
                    {edit ? '¡Cambios guardados!' : '¡Producto publicado!'}
                  </Text>
                  <Text style={[styles.publishedSub, { color: palette.secondary }]}>
                    Tu publicación ya está visible para los clientes en NÜVA.
                  </Text>
                  <PrimaryButton
                    variant="seller"
                    label="Ver mis productos"
                    trailing={
                      <ArrowRight
                        size={18}
                        strokeWidth={glassTokens.iconStroke}
                        color={palette.inkOnAccent}
                      />
                    }
                    onPress={() => router.replace('/seller/products')}
                    style={styles.fullWidth}
                  />
                </GlassCard>
              </Animated.View>
            ) : edit && loadedProductId !== edit ? (
              error ? (
                <Text style={[styles.error, { color: palette.errorText }]}>{error}</Text>
              ) : (
                <ActivityIndicator color={palette.roleSeller} style={styles.loader} />
              )
            ) : (
              <Animated.View
                entering={FadeInDown.duration(motionTokens.normalMs).reduceMotion(ReduceMotion.System)}
                style={styles.formStack}
              >
                <GlassCard blur={false} tint="seller" contentStyle={styles.previewRow}>
                  <ProductPhoto
                    product={{ imageUrl: imageUrl.trim(), category }}
                    style={styles.previewPhoto}
                    radius={18}
                  />
                  <View style={styles.previewCopy}>
                    <Text style={[styles.previewTag, { color: palette.roleSellerText }]}>
                      Vista previa · {categoryMeta.label}
                    </Text>
                    <Text numberOfLines={1} style={[styles.previewName, { color: palette.ink }]}>
                      {name.trim() || 'Nombre de tu producto'}
                    </Text>
                    <Text style={[styles.previewPrice, { color: palette.roleSellerText }]}>
                      {previewPrice}
                    </Text>
                  </View>
                </GlassCard>

                <GlassCard blur variant="container" contentStyle={styles.formCard}>
                  <AppTextField
                    label="Nombre"
                    placeholder="Ej. Audífonos Nova Studio"
                    value={name}
                    onChangeText={setName}
                    Icon={Tag}
                  />

                  <AppTextField
                    label="Descripción"
                    placeholder="Cuenta qué hace especial a este producto…"
                    value={description}
                    onChangeText={setDescription}
                    multiline
                  />

                  <View style={styles.catGroup}>
                    <Text style={[styles.catHeading, { color: palette.secondary }]}>Categoría</Text>
                    <View style={styles.categories}>
                      {PRODUCT_CATEGORIES.map(({ key, label, Icon }) => (
                        <CategoryChip
                          key={key}
                          label={label}
                          Icon={Icon}
                          selected={category === key}
                          onPress={() => setCategory(key)}
                        />
                      ))}
                    </View>
                  </View>

                  <AppTextField
                    label="Precio (USD)"
                    placeholder="0.00"
                    value={price}
                    onChangeText={setPrice}
                    Icon={DollarSign}
                    keyboardType="decimal-pad"
                  />

                  <AppTextField
                    label="URL de imagen (opcional)"
                    placeholder="https://…"
                    value={imageUrl}
                    onChangeText={setImageUrl}
                    Icon={ImageIcon}
                    autoCapitalize="none"
                  />

                  {error ? (
                    <Text style={[styles.error, { color: palette.errorText }]}>{error}</Text>
                  ) : null}

                  <PrimaryButton
                    variant="seller"
                    label={
                      loading
                        ? edit
                          ? 'Guardando…'
                          : 'Publicando…'
                        : edit
                          ? 'Guardar cambios'
                          : 'Publicar producto'
                    }
                    loading={loading}
                    trailing={
                      !loading ? (
                        <ArrowRight
                          size={18}
                          strokeWidth={glassTokens.iconStroke}
                          color={palette.inkOnAccent}
                        />
                      ) : undefined
                    }
                    onPress={() => {
                      void submit();
                    }}
                  />
                </GlassCard>
              </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AppBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
  },
  flex: {
    flex: 1,
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacingTokens.screenMargin,
    gap: 14,
  },
  title: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 28,
    lineHeight: 32,
  },
  scroll: {
    paddingHorizontal: spacingTokens.screenMargin,
    paddingBottom: 36,
    paddingTop: 6,
  },
  formStack: {
    gap: 14,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 14,
  },
  previewPhoto: {
    width: 72,
    height: 72,
  },
  previewCopy: {
    flex: 1,
    gap: 3,
  },
  previewTag: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 11.5,
  },
  previewName: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: 15.5,
  },
  previewPrice: {
    fontFamily: typographyTokens.displayFont,
    fontSize: 16,
  },
  formCard: {
    padding: 20,
    gap: 14,
  },
  catGroup: {
    gap: 6,
  },
  catHeading: {
    fontFamily: typographyTokens.bodySemiBold,
    fontSize: typographyTokens.scale.caption,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  error: {
    fontFamily: typographyTokens.bodyMedium,
    fontSize: 13,
  },
  loader: {
    marginTop: 44,
  },
  publishedCard: {
    padding: 26,
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
  },
  publishedOrb: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  publishedTitle: {
    fontFamily: typographyTokens.editorialFont,
    fontSize: 28,
    lineHeight: 32,
    textAlign: 'center',
  },
  publishedSub: {
    fontFamily: typographyTokens.bodyRegular,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  fullWidth: {
    width: '100%',
  },
});
