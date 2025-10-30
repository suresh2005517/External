angular.module('AnalyticsApp')
  .factory('ApiService', function($http) {
    const base = '/api';
    return {
      getMetrics() {
        return $http.get(base + '/metrics');
      },
      postMetric(payload) {
        return $http.post(base + '/metrics', payload);
      }
    };
  });
