import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export const aiRouter = createTRPCRouter({
  // Generate design suggestions
  generateDesignSuggestions: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1),
        designType: z.enum(["logo", "poster", "banner", "card", "flyer"]),
        style: z.string().optional(),
        colors: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { prompt, designType, style, colors } = input;

      try {
        const systemPrompt = `You are a professional graphic designer AI. Generate detailed design suggestions for a ${designType} based on the user's request.

        Consider:
        - Layout composition
        - Color schemes
        - Typography suggestions
        - Visual hierarchy
        - Brand consistency

        Provide practical, actionable design advice in JSON format with the following structure:
        {
          "layout": "description of layout structure",
          "colors": ["color1", "color2", "color3"],
          "typography": "font suggestions and text hierarchy",
          "elements": ["list of visual elements to include"],
          "style": "overall design style description"
        }`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            { role: "system", content: systemPrompt },
            {
              role: "user",
              content: `Design request: ${prompt}${style ? `. Style: ${style}` : ''}${colors?.length ? `. Preferred colors: ${colors.join(', ')}` : ''}`
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        });

        const suggestions = completion.choices[0]?.message?.content;

        // Log AI generation
        await ctx.prisma.aiGeneration.create({
          data: {
            userId: ctx.session.user.id,
            type: "DESIGN",
            prompt,
            result: { suggestions, designType, style, colors },
            model: "gpt-4",
          },
        });

        return { suggestions };
      } catch (error) {
        console.error("AI Design Generation Error:", error);
        throw new Error("Failed to generate design suggestions");
      }
    }),

  // Generate image with DALL-E
  generateImage: protectedProcedure
    .input(
      z.object({
        prompt: z.string().min(1),
        size: z.enum(["256x256", "512x512", "1024x1024"]).default("1024x1024"),
        quality: z.enum(["standard", "hd"]).default("standard"),
        style: z.enum(["vivid", "natural"]).default("vivid"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const response = await openai.images.generate({
          model: "dall-e-3",
          prompt: input.prompt,
          n: 1,
          size: input.size,
          quality: input.quality,
          style: input.style,
        });

        const imageUrl = response.data[0]?.url;

        // Log AI generation
        await ctx.prisma.aiGeneration.create({
          data: {
            userId: ctx.session.user.id,
            type: "IMAGE",
            prompt: input.prompt,
            result: { imageUrl, ...input },
            model: "dall-e-3",
            cost: 0.04, // DALL-E 3 standard pricing
          },
        });

        return { imageUrl };
      } catch (error) {
        console.error("AI Image Generation Error:", error);
        throw new Error("Failed to generate image");
      }
    }),

  // Generate logo concepts
  generateLogo: protectedProcedure
    .input(
      z.object({
        businessName: z.string().min(1),
        industry: z.string(),
        style: z.string().optional(),
        colors: z.array(z.string()).optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { businessName, industry, style, colors, description } = input;

      try {
        const logoPrompt = `Create a professional logo design for "${businessName}", a ${industry} business.
        ${description ? `Business description: ${description}. ` : ''}
        ${style ? `Design style: ${style}. ` : ''}
        ${colors?.length ? `Preferred colors: ${colors.join(', ')}. ` : ''}
        The logo should be clean, memorable, scalable, and appropriate for the industry.
        Design should work well in both color and monochrome versions.`;

        // Generate multiple logo concepts
        const concepts = await Promise.all([
          openai.images.generate({
            model: "dall-e-3",
            prompt: logoPrompt + " Minimalist and modern style.",
            n: 1,
            size: "1024x1024",
            quality: "hd",
          }),
          openai.images.generate({
            model: "dall-e-3",
            prompt: logoPrompt + " Classic and professional style.",
            n: 1,
            size: "1024x1024",
            quality: "hd",
          }),
        ]);

        const logoUrls = concepts.map(response => response.data[0]?.url).filter(Boolean);

        // Log AI generation
        await ctx.prisma.aiGeneration.create({
          data: {
            userId: ctx.session.user.id,
            type: "LOGO",
            prompt: logoPrompt,
            result: { logoUrls, businessName, industry, style, colors },
            model: "dall-e-3",
            cost: 0.08, // 2 images
          },
        });

        return { logoUrls };
      } catch (error) {
        console.error("AI Logo Generation Error:", error);
        throw new Error("Failed to generate logo concepts");
      }
    }),

  // Generate marketing copy
  generateCopy: protectedProcedure
    .input(
      z.object({
        type: z.enum(["headline", "description", "cta", "slogan"]),
        businessName: z.string(),
        industry: z.string(),
        target: z.string().optional(),
        tone: z.enum(["professional", "casual", "friendly", "bold", "elegant"]).optional(),
        length: z.enum(["short", "medium", "long"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { type, businessName, industry, target, tone, length } = input;

      try {
        const systemPrompt = `You are a professional copywriter. Generate compelling ${type} copy for marketing materials.`;

        const userPrompt = `Create ${length || 'medium'} length ${type} for "${businessName}", a ${industry} business.
        ${target ? `Target audience: ${target}. ` : ''}
        ${tone ? `Tone: ${tone}. ` : ''}
        Provide 3-5 different options in JSON format: { "options": ["option1", "option2", ...] }`;

        const completion = await openai.chat.completions.create({
          model: "gpt-4",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.8,
          max_tokens: 500,
        });

        const result = completion.choices[0]?.message?.content;

        // Log AI generation
        await ctx.prisma.aiGeneration.create({
          data: {
            userId: ctx.session.user.id,
            type: "TEXT",
            prompt: userPrompt,
            result: { copy: result, type, businessName, industry },
            model: "gpt-4",
          },
        });

        return { copy: result };
      } catch (error) {
        console.error("AI Copy Generation Error:", error);
        throw new Error("Failed to generate marketing copy");
      }
    }),

  // Get user's AI generation history
  getGenerationHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(20),
        type: z.enum(["TEXT", "IMAGE", "DESIGN", "LOGO"]).optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const { limit, type } = input;

      return ctx.prisma.aiGeneration.findMany({
        where: {
          userId: ctx.session.user.id,
          ...(type && { type }),
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      });
    }),

  // Get AI usage statistics
  getUsageStats: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const [totalGenerations, currentMonthGenerations, totalCost] = await Promise.all([
      ctx.prisma.aiGeneration.count({
        where: { userId },
      }),
      ctx.prisma.aiGeneration.count({
        where: {
          userId,
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),
      ctx.prisma.aiGeneration.aggregate({
        where: { userId },
        _sum: { cost: true },
      }),
    ]);

    return {
      totalGenerations,
      currentMonthGenerations,
      totalCost: totalCost._sum.cost || 0,
    };
  }),
});
