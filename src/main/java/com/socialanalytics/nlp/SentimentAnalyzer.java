package com.socialanalytics.nlp;

import edu.stanford.nlp.pipeline.StanfordCoreNLP;
import edu.stanford.nlp.sentiment.SentimentCoreAnnotations;
import edu.stanford.nlp.neural.rnn.RNNCoreAnnotations;
import edu.stanford.nlp.pipeline.Annotation;
import edu.stanford.nlp.trees.Tree;
import edu.stanford.nlp.util.CoreMap;
import com.socialanalytics.utils.LoggerUtil;
import org.slf4j.Logger;
import java.util.Properties;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

/**
 * NLP-based sentiment analysis using Stanford CoreNLP
 */
public class SentimentAnalyzer {
    private static final Logger logger = LoggerUtil.getLogger(SentimentAnalyzer.class);
    private StanfordCoreNLP pipeline;
    private static final String[] SENTIMENT_LABELS = {"Very Negative", "Negative", "Neutral", "Positive", "Very Positive"};

    public SentimentAnalyzer() {
        initializePipeline();
    }

    private void initializePipeline() {
        try {
            Properties props = new Properties();
            props.setProperty("annotators", "tokenize, ssplit, parse, sentiment");
            props.setProperty("tokenize.language", "en");
            props.setProperty("ssplit.eolonly", "true");
            props.setProperty("parse.model", "edu/stanford/nlp/models/srparser/englishSR.ser.gz");
            props.setProperty("sentiment.model", "edu/stanford/nlp/models/sentiment/sentiment.ser.gz");
            
            this.pipeline = new StanfordCoreNLP(props);
            logger.info("Stanford CoreNLP pipeline initialized successfully");
        } catch (Exception e) {
            logger.error("Failed to initialize Stanford CoreNLP pipeline", e);
            throw new RuntimeException("Could not initialize sentiment analyzer", e);
        }
    }

    /**
     * Analyze sentiment of a single text
     */
    public SentimentResult analyzeSentiment(String text) {
        if (text == null || text.trim().isEmpty()) {
            return new SentimentResult(0.0, "Neutral", 0.0);
        }

        try {
            Annotation annotation = new Annotation(text);
            pipeline.annotate(annotation);

            List<CoreMap> sentences = annotation.get(CoreAnnotations.SentencesAnnotation.class);
            if (sentences.isEmpty()) {
                return new SentimentResult(0.0, "Neutral", 0.0);
            }

            double totalSentiment = 0.0;
            int sentenceCount = 0;

            for (CoreMap sentence : sentences) {
                Tree tree = sentence.get(SentimentCoreAnnotations.SentimentAnnotatedTree.class);
                int sentiment = RNNCoreAnnotations.getPredictedClass(tree);
                totalSentiment += sentiment;
                sentenceCount++;
            }

            double avgSentiment = sentenceCount > 0 ? totalSentiment / sentenceCount : 0.0;
            String sentimentLabel = getSentimentLabel(avgSentiment);
            double confidence = calculateConfidence(avgSentiment);

            logger.debug("Analyzed sentiment for text: '{}' -> {} (score: {})", 
                        text.substring(0, Math.min(50, text.length())), sentimentLabel, avgSentiment);

            return new SentimentResult(avgSentiment, sentimentLabel, confidence);

        } catch (Exception e) {
            logger.error("Error analyzing sentiment for text: {}", text, e);
            return new SentimentResult(0.0, "Neutral", 0.0);
        }
    }

    /**
     * Analyze sentiment of multiple texts
     */
    public List<SentimentResult> analyzeSentimentBatch(List<String> texts) {
        List<SentimentResult> results = new ArrayList<>();
        
        for (String text : texts) {
            results.add(analyzeSentiment(text));
        }
        
        logger.info("Analyzed sentiment for {} texts", texts.size());
        return results;
    }

    /**
     * Get sentiment distribution from a list of texts
     */
    public SentimentDistribution getSentimentDistribution(List<String> texts) {
        Map<String, Integer> distribution = new HashMap<>();
        double totalSentiment = 0.0;
        int count = 0;

        for (String text : texts) {
            SentimentResult result = analyzeSentiment(text);
            distribution.put(result.getLabel(), distribution.getOrDefault(result.getLabel(), 0) + 1);
            totalSentiment += result.getScore();
            count++;
        }

        double averageSentiment = count > 0 ? totalSentiment / count : 0.0;
        
        logger.info("Calculated sentiment distribution for {} texts. Average: {}", count, averageSentiment);
        
        return new SentimentDistribution(distribution, averageSentiment, count);
    }

    /**
     * Detect emotional keywords in text
     */
    public Map<String, Integer> detectEmotionalKeywords(String text) {
        Map<String, Integer> keywords = new HashMap<>();
        
        // Positive keywords
        String[] positiveWords = {"love", "amazing", "great", "excellent", "fantastic", "wonderful", "awesome", "perfect", "brilliant", "outstanding"};
        // Negative keywords
        String[] negativeWords = {"hate", "terrible", "awful", "horrible", "disgusting", "worst", "bad", "sucks", "disappointing", "frustrating"};
        
        String lowerText = text.toLowerCase();
        
        for (String word : positiveWords) {
            int count = countOccurrences(lowerText, word);
            if (count > 0) {
                keywords.put("positive_" + word, count);
            }
        }
        
        for (String word : negativeWords) {
            int count = countOccurrences(lowerText, word);
            if (count > 0) {
                keywords.put("negative_" + word, count);
            }
        }
        
        return keywords;
    }

    /**
     * Analyze sentiment trends over time
     */
    public SentimentTrend analyzeSentimentTrend(List<SentimentTimePoint> timePoints) {
        if (timePoints.isEmpty()) {
            return new SentimentTrend(new ArrayList<>(), 0.0, "stable");
        }

        List<Double> sentimentScores = new ArrayList<>();
        for (SentimentTimePoint point : timePoints) {
            sentimentScores.add(point.getSentimentScore());
        }

        double averageSentiment = sentimentScores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
        String trend = calculateTrend(sentimentScores);

        logger.info("Analyzed sentiment trend over {} time points. Average: {}, Trend: {}", 
                   timePoints.size(), averageSentiment, trend);

        return new SentimentTrend(sentimentScores, averageSentiment, trend);
    }

    private String getSentimentLabel(double sentimentScore) {
        int index = (int) Math.round(sentimentScore);
        if (index < 0) index = 0;
        if (index >= SENTIMENT_LABELS.length) index = SENTIMENT_LABELS.length - 1;
        return SENTIMENT_LABELS[index];
    }

    private double calculateConfidence(double sentimentScore) {
        // Calculate confidence based on how far the score is from neutral (2.0)
        double distanceFromNeutral = Math.abs(sentimentScore - 2.0);
        return Math.min(distanceFromNeutral / 2.0, 1.0);
    }

    private int countOccurrences(String text, String word) {
        int count = 0;
        int index = 0;
        while ((index = text.indexOf(word, index)) != -1) {
            count++;
            index += word.length();
        }
        return count;
    }

    private String calculateTrend(List<Double> scores) {
        if (scores.size() < 2) return "stable";
        
        double firstHalf = scores.subList(0, scores.size() / 2).stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
        double secondHalf = scores.subList(scores.size() / 2, scores.size()).stream().mapToDouble(Double::doubleValue).average().orElse(0.0);
        
        double difference = secondHalf - firstHalf;
        
        if (difference > 0.5) return "improving";
        else if (difference < -0.5) return "declining";
        else return "stable";
    }

    /**
     * Sentiment analysis result
     */
    public static class SentimentResult {
        private final double score;
        private final String label;
        private final double confidence;

        public SentimentResult(double score, String label, double confidence) {
            this.score = score;
            this.label = label;
            this.confidence = confidence;
        }

        public double getScore() { return score; }
        public String getLabel() { return label; }
        public double getConfidence() { return confidence; }

        @Override
        public String toString() {
            return String.format("SentimentResult{score=%.2f, label='%s', confidence=%.2f}", score, label, confidence);
        }
    }

    /**
     * Sentiment distribution across multiple texts
     */
    public static class SentimentDistribution {
        private final Map<String, Integer> distribution;
        private final double averageSentiment;
        private final int totalCount;

        public SentimentDistribution(Map<String, Integer> distribution, double averageSentiment, int totalCount) {
            this.distribution = distribution;
            this.averageSentiment = averageSentiment;
            this.totalCount = totalCount;
        }

        public Map<String, Integer> getDistribution() { return distribution; }
        public double getAverageSentiment() { return averageSentiment; }
        public int getTotalCount() { return totalCount; }

        @Override
        public String toString() {
            return String.format("SentimentDistribution{distribution=%s, average=%.2f, count=%d}", 
                               distribution, averageSentiment, totalCount);
        }
    }

    /**
     * Sentiment trend over time
     */
    public static class SentimentTrend {
        private final List<Double> sentimentScores;
        private final double averageSentiment;
        private final String trend;

        public SentimentTrend(List<Double> sentimentScores, double averageSentiment, String trend) {
            this.sentimentScores = sentimentScores;
            this.averageSentiment = averageSentiment;
            this.trend = trend;
        }

        public List<Double> getSentimentScores() { return sentimentScores; }
        public double getAverageSentiment() { return averageSentiment; }
        public String getTrend() { return trend; }

        @Override
        public String toString() {
            return String.format("SentimentTrend{average=%.2f, trend='%s', points=%d}", 
                               averageSentiment, trend, sentimentScores.size());
        }
    }

    /**
     * Time point for sentiment analysis
     */
    public static class SentimentTimePoint {
        private final long timestamp;
        private final double sentimentScore;
        private final String text;

        public SentimentTimePoint(long timestamp, double sentimentScore, String text) {
            this.timestamp = timestamp;
            this.sentimentScore = sentimentScore;
            this.text = text;
        }

        public long getTimestamp() { return timestamp; }
        public double getSentimentScore() { return sentimentScore; }
        public String getText() { return text; }
    }
}
